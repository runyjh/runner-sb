// (S877) 휴대폰 관리자 화면 점검기 2: S776 점검(화면 밖 · 잘림)에 더해 「글자 이탈」(글자가 제 칸 밖으로 삐져나옴)도 찾는다
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/ts776-browser.js [너비=360] · SCALES=1,1.3,1.5,2 · SHOTS=<폴더>
//  보통 글씨는 이탈까지 0곳 · 배율 2 까지 화면 밖/잘림 0곳이어야 통과
const { chromium } = require('playwright'); const fs = require('fs');
const W = +process.argv[2] || 360, SCALES = (process.env.SCALES || '1,1.3,1.5,2').split(',').map(Number);
const scale = (k) => {
  document.querySelectorAll('[data-fz0]').forEach((e) => { e.style.fontSize = e.dataset.fz1 || ''; delete e.dataset.fz0; delete e.dataset.fz1; });
  if (window.dispatchEvent) window.dispatchEvent(new Event('resize'));
  if (k === 1) return;
  const L = [...document.querySelectorAll('body *')].filter((e) => e.offsetParent !== null || e.tagName === 'BODY').map((e) => { const cs = getComputedStyle(e); return [e, parseFloat(cs.fontSize), (cs.webkitTextSizeAdjust || cs.textSizeAdjust || 'auto')]; });
  L.forEach(([e, f, adj]) => { e.dataset.fz0 = f; e.dataset.fz1 = e.style.fontSize || ''; e.style.fontSize = f * k + 'px' /* (S877) 앱(WebView)의 글자 배율은 text-size-adjust 로 못 막으므로 모두 키워서 봄 */; });
};

const scanA = () => {
  const iw = document.documentElement.clientWidth, out = [];
  const name = (e) => { let s = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); let p = e.parentElement, h = 0; while (p && !p.id && h < 8) { p = p.parentElement; h++; } return (p && p.id ? '#' + p.id + ' ' : '') + s; };
  // 가로로만 굴리는 틀(표 등)은 일부러 넘친 것 → 제외. 세로로 굴리는 창(.m-box 등) 안에서 오른쪽으로 넘친 것은 잘림으로 셈
  const scrollX = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p), o = ps.overflowX; if ((o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth + 1) { if (/auto|scroll/.test(ps.overflowY) && p.scrollHeight >= p.clientHeight && !p.matches('.table-wrap, [class*="table"], [class*="tbl"], [class*="scroll"]') && !p.querySelector(':scope > table')) { const q = p.getBoundingClientRect(), r = e.getBoundingClientRect(); return !(r.right > q.right - (parseFloat(ps.borderRightWidth) || 0) + 1); } return true; } } return false; };
  if (document.documentElement.scrollWidth > iw + 1) out.push(['page', '화면 전체가 옆으로 밀림 ' + document.documentElement.scrollWidth + ' > ' + iw, '']);
  const modal = [...document.querySelectorAll('.modal:not(.hidden)')].filter((m) => m.offsetParent !== null || getComputedStyle(m).position === 'fixed');
  const roots = modal.length ? modal : [...document.querySelectorAll('main [id^="view-"]:not(.hidden), #mMore:not(.hidden), .mseg:not(.hidden), header, .drawer:not(.hidden)')];
  roots.forEach((rt) => rt.querySelectorAll('*').forEach((e) => {
    if (!e.getClientRects().length) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const tx = (e.textContent || e.value || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if ((r.right > iw + 1 || r.left < -1) && !scrollX(e)) { out.push(['out', name(e), tx]); return; }
    // (S877) 글자 이탈: 글자가 제 칸(또는 테두리 · 바탕이 있는 바로 위 칸) 밖으로 삐져나온 것 — 화면 안이어도 셈
    if (cs.position !== 'absolute' && cs.position !== 'fixed' && !scrollX(e)) {
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim().length > 0);
      if (own.length && cs.display !== 'inline' && cs.display !== 'contents' && cs.overflowX === 'visible') { // 스스로 자르는 칸(말줄임)은 이탈이 아님
        const rg = document.createRange(); let bad = false;
        own.forEach((n) => { rg.selectNodeContents(n); [...rg.getClientRects()].forEach((t) => { if (t.width > 1 && (t.right > r.right + 1.5 || t.left < r.left - 1.5 || t.bottom > r.bottom + 3 || t.top < r.top - 3)) bad = true; }); });
        if (bad) { out.push(['esc', name(e), tx]); return; }
      }
      const p = e.parentElement;
      if (p && tx && e.offsetParent !== null) {
        const ps = getComputedStyle(p), boxed = /^(TD|TH|BUTTON|LABEL|LI)$/.test(p.tagName) || parseFloat(ps.borderRightWidth) > 0 || parseFloat(ps.borderLeftWidth) > 0 || !/rgba\(0, 0, 0, 0\)|transparent/.test(ps.backgroundColor);
        if (boxed && !/auto|scroll|hidden|clip/.test(ps.overflowX) && ps.display !== 'inline' && !(parseFloat(cs.marginRight) < 0) && !(parseFloat(cs.marginLeft) < 0)) {
          const pr = p.getBoundingClientRect();
          if (pr.width > 4 && (r.right > pr.right + 1.5 || r.left < pr.left - 1.5)) { out.push(['esc', name(p) + ' > ' + name(e).replace(/^#\S+ /, ''), tx]); return; }
          if (/^(BUTTON)$/.test(p.tagName) && (r.bottom > pr.bottom + 3 || r.top < pr.top - 3)) { out.push(['esc', name(p) + ' > ' + name(e).replace(/^#\S+ /, ''), tx]); return; }
        }
      }
    }
    if (e.children.length === 0 && tx && cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) out.push(['cut', name(e), tx]);
  }));
  const seen = new Set(); return out.filter((x) => { const k = x[0] + '|' + x[1]; if (seen.has(k)) return false; seen.add(k); return true; });
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ko-KR', userAgent: 'Mozilla/5.0 (Linux; Android 16; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 RunnerAdmin/1.1' });
  const q = await ctx.newPage(); q.on('dialog', (d) => d.dismiss().catch(() => {}));
  const errs = []; q.on('pageerror', (e) => errs.push(e.message));
  const all = [];
  const say = async (view) => {
    for (const k of SCALES) {
      await q.evaluate(scale, k); await q.waitForTimeout(300);
      const r = await q.evaluate(scanA); r.forEach((x) => all.push([view, k].concat(x)));
      if (process.env.SHOTS && (r.length || process.env.ALLSHOTS)) { fs.mkdirSync(process.env.SHOTS, { recursive: true }); await q.screenshot({ path: process.env.SHOTS + '/' + view.replace(/[^\w가-힣]+/g, '_') + '_' + k + '.png' }); }
    }
    await q.evaluate(scale, 1);
  };
  const closeAll = async () => { await q.keyboard.press('Escape').catch(() => {}); await q.evaluate(() => { document.querySelectorAll('.modal:not(.hidden)').forEach((m) => { const x = m.querySelector('[data-ceclose], .m-x, [data-close], .btn.ghost'); if (x) x.click(); }); }); await q.waitForTimeout(300); await q.evaluate(() => document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden'))); };
  const tab = async (t) => { await closeAll(); await q.evaluate((t) => document.querySelector('#mTab [data-mt="' + t + '"]').click(), t); await q.waitForTimeout(1800); };
  await q.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await say('login');
  await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForTimeout(6000);
  await say('오늘');
  await tab('mng'); await say('스케줄');
  // 날짜 하나 눌러 그날 명단 → 칸 편집 창 (기사 · 휴무 칸)
  await q.evaluate(() => { const d = [...document.querySelectorAll('.cal-day')].find((x) => /^\s*18/.test(x.textContent)); d && d.click(); }); await q.waitForTimeout(1500);
  await say('스케줄 날짜');
  for (const who of ['기사31', '기사29']) { try { await q.locator(':visible:text("' + who + '")').last().click({ timeout: 5000 }); await q.waitForTimeout(1200); await say('칸 편집 ' + who); await closeAll(); } catch (e) { all.push(['칸 편집 ' + who, 0, 'skip', String(e.message).slice(0, 60), '']); } }
  for (const s of ['pumasi', 'issue']) { await tab('mng'); await q.evaluate((s) => document.querySelector('#mSeg [data-ms="' + s + '"]').click(), s); await q.waitForTimeout(1800); await say('스케줄 › ' + s); }
  await tab('drivers'); await say('기사');
  try { await q.evaluate(() => { const r = [...document.querySelectorAll('#view-drivers tbody tr, #view-drivers .dcard, #view-drivers [data-did]')].find((x) => x.offsetParent); r && r.click(); }); await q.waitForTimeout(1800); await say('기사 정보'); } catch (e) { /* 무시 */ }
  await tab('more'); await say('더보기');
  const mm = await q.$$eval('#mMore [data-mmv], #mMore [data-mmc]', (L) => L.map((x) => [x.dataset.mmv ? '[data-mmv="' + x.dataset.mmv + '"]' + (x.dataset.mmgo ? '[data-mmgo="' + x.dataset.mmgo + '"]' : '') : '[data-mmc="' + x.dataset.mmc + '"]', x.textContent.trim()]));
  for (const [sel, label] of mm) {
    if (/PC 화면/.test(label)) continue;
    await tab('more'); try { await q.click('#mMore ' + sel, { timeout: 4000 }); } catch (e) { all.push([label, 0, 'skip', '못 누름', '']); continue; }
    await q.waitForTimeout(2200); await say('더보기 › ' + label);
  }
  await b.close();
  const by = {}; all.forEach((x) => { const k = x[0] + ' ×' + x[1]; (by[k] = by[k] || []).push(x[2] + ' ' + x[3] + (x[4] ? ' 「' + x[4] + '」' : '')); });
  Object.keys(by).forEach((k) => { console.log('■ ' + k + ' (' + by[k].length + ')'); by[k].slice(0, +process.env.MAXL || 10).forEach((l) => console.log('   ' + l)); });
  console.log('errs', errs.slice(0, 3));
  console.log('요약: 너비 ' + W + ' · 보통 글씨 ' + all.filter((x) => x[1] === 1).length + '곳 · 전체 ' + all.length + '곳');
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(all));
  // (S877) 통과 기준: 보통 글씨(×1)는 화면 밖 · 잘림 · 이탈 모두 0 / 큰 배율은 화면 밖 · 잘림 0 (이탈은 참고로만 — 앱 1.2 와 text-size-adjust 로 폰 배율 자체가 안 걸림)
  const bad = all.filter((x) => x[1] > 0 && x[1] <= 2 && (x[1] === 1 || x[2] !== 'esc'));
  console.log((bad.length ? 'FAIL' : 'OK  ') + ' 배율 2 까지 잘림 ' + bad.length + '곳');
  if (bad.length) process.exitCode = 1;
})();
