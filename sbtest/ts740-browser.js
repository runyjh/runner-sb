// (S740) 모든 메뉴 글자 잘림 검사: 고르는 칸 · 입력 칸 · 단추 · 탭 · 표 머리글 · 라벨의 글자가 잘리는 곳이 없어야 한다
//  PC 폭 1280 / 1440 / 1920 × 설정 › 화면 글자 크기 3단계(작게 · 보통 · 크게) — 메뉴마다 탭을 하나씩 눌러 가며 잰다 (+ 모든 창의 고정 글자)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행 · OUT=<파일> 을 주면 찾은 것을 JSON 으로 저장
const { chromium } = require('playwright');
const fs = require('fs');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const WIDTHS = (process.env.WIDTHS || '1280,1440,1920').split(',').map(Number), FS = ['fs-s', '', 'fs-l'];

/* 화면 안에서 도는 검사: 지금 보이는 것 가운데 글자가 잘린 것의 목록 */
function scanPage(rootSel) {
  const out = [], cv = document.createElement('canvas').getContext('2d');
  const tw = (el, txt) => { const cs = getComputedStyle(el); cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; let w = cv.measureText(txt).width; const ls = parseFloat(cs.letterSpacing); if (ls) w += ls * txt.length; return w; };
  const vis = (el) => { if (!el.getClientRects().length) return false; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.opacity === '0') return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = (el) => { let s = el.tagName.toLowerCase(); if (el.id) return s + '#' + el.id; const c = String(el.className && el.className.baseVal !== undefined ? '' : el.className || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.'); if (c) s += '.' + c; let p = el.parentElement, hop = 0; while (p && !p.id && hop < 6) { p = p.parentElement; hop++; } return (p && p.id ? '#' + p.id + ' ' : '') + s; };
  const add = (el, kind, txt, need, have) => out.push({ k: kind, el: name(el), t: String(txt).replace(/\s+/g, ' ').trim().slice(0, 30), need: Math.round(need), have: Math.round(have) });
  const pad = (cs) => (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const roots = [...document.querySelectorAll(rootSel)].filter(vis);
  const seen = new Set();
  roots.forEach((root) => root.querySelectorAll('*').forEach((el) => {
    if (seen.has(el) || !vis(el)) return; seen.add(el);
    const tag = el.tagName, cs = getComputedStyle(el);
    if (tag === 'SELECT') {
      if (el.multiple || el.size > 1) return;
      const longest = [...el.options].filter((o) => !o.hidden && !o.disabled || o.selected).reduce((m, o) => Math.max(m, tw(el, o.textContent.trim())), 0), txt = ([...el.options].sort((a, b) => b.textContent.length - a.textContent.length)[0] || {}).textContent || '';
      const arrow = cs.appearance === 'none' || cs.webkitAppearance === 'none' ? 0 : 18; // 기본 모양은 화살표 자리가 안쪽 여백 밖에 따로 있음
      const have = el.clientWidth - pad(cs) - arrow; if (longest > have + 1) add(el, 'select', txt, longest, have); return;
    }
    if (tag === 'INPUT') {
      const ty = (el.type || 'text').toLowerCase(); if (/^(checkbox|radio|file|hidden|range|color|button|submit|image)$/.test(ty)) return;
      const have = el.clientWidth - pad(cs);
      if (ty === 'date' || ty === 'month' || ty === 'time' || ty === 'datetime-local') { const need = tw(el, ty === 'date' ? '2026-12-30' : ty === 'month' ? '2026년 12월' : ty === 'time' ? '오후 12:30' : '2026-12-30 오후 12:30') + 26; if (need > have + 1) add(el, ty, el.value || ty, need, have); return; }
      const txt = el.value ? '' : (el.placeholder || ''); if (!txt) return; const need = tw(el, txt); if (need > have + 1) add(el, 'placeholder', txt, need, have); return;
    }
    if (tag === 'TEXTAREA' || tag === 'OPTION' || tag === 'SVG' || tag === 'svg' || tag === 'CANVAS' || tag === 'IMG') return;
    // 제 글자를 가진 것만 (글자 없는 틀은 건너뜀)
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim()).map((n) => n.nodeValue.trim()).join(' '); if (!own) return;
    if (parseFloat(cs.fontSize) < 1) return;
    if (el.closest('#sbPill, .cal-day .mi')) return; // 연결 상태 표시 · 달력 칸 안의 메모 내용(자료)은 대상이 아님
    const inCell = !!el.closest('td'), ctl = !!el.closest('button, th, label, .tab, .chip, .seg, a, h1, h2, h3, h4, summary, legend, .btn');
    const clipX = /hidden|clip/.test(cs.overflowX) || cs.textOverflow === 'ellipsis';
    if (clipX && el.scrollWidth > el.clientWidth + 1) { add(el, inCell && !ctl ? 'cell' : 'text', own, el.scrollWidth, el.clientWidth); return; }
    if (/hidden|clip/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 3 && cs.display !== 'inline') { add(el, inCell && !ctl ? 'cellY' : 'textY', own, el.scrollHeight, el.clientHeight); return; }
    // 바깥 틀(넘치면 숨기는 틀)에 걸려 잘린 것: 굴릴 수 있는 틀은 제외
    if (!ctl) return;
    const r = el.getBoundingClientRect();
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ps = getComputedStyle(p); if (/auto|scroll/.test(ps.overflowX)) break; if (!/hidden|clip/.test(ps.overflowX)) continue;
      const q = p.getBoundingClientRect(); if (r.right > q.right + 2 || r.left < q.left - 2) add(el, 'outer', own, r.width, Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left))); break;
    }
  }));
  return out;
}

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const found = {}; let states = 0;
  const note = (where, w, f, L) => L.forEach((x) => { const key = x.k + ' | ' + x.el + ' | ' + x.t; (found[key] = found[key] || { where: where, at: [], need: x.need, have: x.have }).at.push(w + (f ? '/' + f : '')); });
  // 지금 화면을 폭 × 글자 크기마다 잼
  const measure = async (where, rootSel) => {
    states++;
    for (const w of WIDTHS) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(60);
      for (const f of FS) {
        await p.evaluate((f) => { const h = document.documentElement.classList; h.remove('fs-s', 'fs-l'); if (f) h.add(f); }, f); await p.waitForTimeout(/스케줄/.test(where) ? 700 : 240); // 스케줄(큰 표)은 다시 그리는 데 시간이 걸림
        note(where, w, f, await p.evaluate(scanPage, rootSel));
      }
    }
    await p.evaluate(() => document.documentElement.classList.remove('fs-s', 'fs-l'));
  };
  const ROOT = '.side, .sidebar, nav, #crumb, [id^="view-"]:not(.hidden)';
  // 메뉴: 옆 메뉴의 모든 항목 → 그 화면의 탭을 하나씩
  const navs = await p.evaluate(() => [...document.querySelectorAll('.nav a[data-view]')].map((a, i) => ({ i: i, t: a.textContent.trim().slice(0, 14) })));
  for (const n of navs) {
    await p.evaluate((i) => { const a = document.querySelectorAll('.nav a[data-view]')[i]; if (a) a.click(); }, n.i); await p.waitForTimeout(1300);
    await measure(n.t, ROOT);
    const tabs = await p.evaluate(() => { const L = [...document.querySelectorAll('[id^="view-"]:not(.hidden) .tab, [id^="view-"]:not(.hidden) .seg button, [id^="view-"]:not(.hidden) [data-step]')].filter((x) => x.getClientRects().length && !x.disabled); L.forEach((x, i) => x.setAttribute('data-ts740', i)); return L.map((x, i) => ({ i: i, t: x.textContent.trim().slice(0, 12), on: x.classList.contains('on') })); });
    for (const t of tabs) {
      if (t.on) continue;
      const hit = await p.evaluate((i) => { const x = document.querySelector('[data-ts740="' + i + '"]'); if (!x || !x.getClientRects().length) return false; x.click(); return true; }, t.i); if (!hit) continue;
      await p.waitForTimeout(900); await measure(n.t + ' › ' + t.t, ROOT);
    }
    await p.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden')));
  }
  // 창: 고정 글자(제목 · 라벨 · 단추)
  const mids = await p.evaluate(() => [...document.querySelectorAll('.modal[id]')].map((m) => m.id));
  for (const id of mids) {
    await p.evaluate((id) => document.getElementById(id).classList.remove('hidden'), id); await p.waitForTimeout(120);
    await measure('창 ' + id, '#' + id);
    await p.evaluate((id) => document.getElementById(id).classList.add('hidden'), id);
  }
  // (S740-2) 넓힌 칸: 내용이 짧아지면 다시 줄어듦 · 창 안에서는 창 밖으로 나가지 않음
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(() => document.querySelector('.nav a[data-view="sched"]').click()); await p.waitForTimeout(2500);
  const cw = () => p.evaluate(() => document.getElementById('sCamp').offsetWidth);
  await p.evaluate(() => { const c = document.getElementById('sCamp'); window.__opt = c.innerHTML; c.innerHTML = '<option>캠프 전체</option><option>아주아주아주 긴 이름의 캠프 하나</option>'; }); await p.waitForTimeout(900); const w1 = await cw();
  await p.evaluate(() => { document.getElementById('sCamp').innerHTML = '<option>전체</option>'; }); await p.waitForTimeout(900); const w2 = await cw();
  await p.evaluate(() => { document.getElementById('sCamp').innerHTML = window.__opt; }); await p.waitForTimeout(600);
  const inBox = await p.evaluate(async () => { const m = document.getElementById('sdModal'); m.classList.remove('hidden'); const s = document.getElementById('sdPlan'); s.options[0].text = '아주 '.repeat(60) + '긴 항목'; await new Promise((r) => setTimeout(r, 900)); const a = s.getBoundingClientRect(), b = m.querySelector('.m-box').getBoundingClientRect(); m.classList.add('hidden'); return Math.round(a.right) + '<=' + Math.round(b.right) + ' ' + (a.right <= b.right + 1 && a.width > 100); });
  const keys = Object.keys(found), hard = keys.filter((k) => !/^cell/.test(k));
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(found, null, 1));
  hard.slice(0, 60).forEach((k) => console.log('  잘림 ' + k + ' @' + found[k].where + ' [' + found[k].need + '>' + found[k].have + '] ' + [...new Set(found[k].at)].join(',')));
  ok(states > 60, '1 살펴본 화면 ' + states + '개 × 폭 ' + WIDTHS.length + ' × 글자 크기 3');
  ok(hard.length === 0, '2 고르는 칸 · 입력 칸 · 단추 · 탭 · 머리글 · 라벨 글자 잘림 ' + hard.length + '곳');
  ok(w1 > w2 + 60, '4 넓힌 칸은 내용이 짧아지면 다시 줄어듦 (' + w1 + '→' + w2 + ')');
  ok(/true$/.test(inBox), '5 창 안의 칸은 창 밖으로 넓어지지 않음 (' + inBox + ')');
  ok(errs.length === 0, '3 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
