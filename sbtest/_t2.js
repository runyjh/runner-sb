// (S883) 휴대폰 관리자 화면 전체 점검기: 전 메뉴 → 메뉴 안 탭 전부 → 줄을 눌러 나오는 펼침 · 창까지 열어 ① 화면 밀림 ② 「…」/숨김 잘림 ③ 칸 밖으로 나간 글 ④ 한 줄 표 숫자가 다음 줄로 넘어감 을 찾는다
//  본사 메일 · 계산서는 시험 자료가 비어 있어 긴 제목 · 큰 금액 가짜 자료를 끼워 넣음 (자료가 있어야 깨지는 화면)
//  준비: SB_URL=http://127.0.0.1:8772/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: [W=360] [ONLY=정규식] node sbtest/ts883-browser.js [캡처 폴더] · 「자료 없음」으로 나온 화면은 점검이 안 된 것 (가짜 자료를 끼워 넣거나 직접 확인)
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || require('os').tmpdir() + '/ts883'; let BAD = 0; fs.mkdirSync(OUT, { recursive: true });
const mk = (i, st, g, title, snip, sender, files, due) => ({ id: 'm' + i, status: st, grp: g, title, snip, sender, from: sender + ' <cls-notice-partner@coupangls.example.com>', mailAt: '2026-12-2' + (i % 3) + ' 14:3' + i, due: due || '', dueAuto: due || '', files: files || [], mine: i % 2 === 0, noticeId: i === 2 ? 'n1' : '', doneBy: '유정훈', doneAt: '2026-12-21 18:20:11', seenBy: '유정훈', seenAt: '2026-12-21 10:00:00', memo: '' });
const FAKE = { ok: true, hasKey: true, on: true, now: '2026-12-22 11:30:00', ping: '2026-12-22 11:20:00', last: '2026-12-22 09:10:00', soon: 2, fresh: 2, rows: [
  mk(1, '새 메일', 'w', '[쿠팡로지스틱스서비스] 12월 4주차 프레시백 비정상 회수 건 소명 요청 드립니다 (회신 필수)', '안녕하세요. 쿠팡로지스틱스서비스 운영팀입니다. 아래 건에 대하여 12/24(목) 18시까지 소명 자료를 회신하여 주시기 바랍니다.', '쿠팡로지스틱스서비스 운영지원팀 영업점 담당자', ['12월4주차_프레시백_비정상회수_러너.pdf', '소명양식.xlsx'], '2026-12-24'),
  mk(2, '확인', 'o', '[공지] 연말 피크 기간(12/23~12/31) 물량 운영 계획 및 입차 시간 변경 안내', '피크 기간 동안 1회전 입차 시간이 30분 앞당겨집니다. 각 영업점은 소속 기사님께 전달 부탁드립니다.', 'CLS 수도권 캠프 운영 담당', [], ''),
  mk(3, '처리 끝', 'm', '11월 정산 차감 내역 확정 안내 (이의신청 기한 경과)', '11월 정산 차감 내역이 확정되었습니다.', '쿠팡로지스틱스서비스 정산팀', ['11월_차감내역.xlsx'], '2026-12-20'),
  mk(4, '새 메일', 'c', '위탁 계약 갱신 서류 제출 요청', '갱신 서류를 제출해 주세요', 'CLS 계약 담당', [], '2026-12-23')] };
const TI = { ok: true, suppliers: [], buyer: {}, list: [1,2,3].map((i) => ({ id: 'TI-2026-11-000' + i, date: '2026-11-30', sup: { name: ['주식회사 러너로지스틱스파트너스 강서지점', '김철수운송', '(유)대한퀵플렉스물류서비스'][i-1], ceo: '홍길동', no: '123-45-6789' + i }, hasDrv: true, appOn: i !== 2, loginIds: ['runner.gangseo' + i, 'sub.id.long' + i], items: [{ name: '11월 배송 위탁 수수료 (강서1캠프 201A 외 3개 노선)' }, { name: 'x' }], supply: 123456789 * i, tax: 12345678 * i, total: 135802467 * i, kind: '세금계산서', nts: i === 1 ? '등록' : '미등록', pub: i !== 3 })) };
const W = Number(process.env.W || 360);
const scan = () => { const out = []; const seen = new Set(), iw = document.documentElement.clientWidth;
  const name = (e) => { const nm = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); let p = e.parentElement; while (p && !p.id) p = p.parentElement; return (p ? '#' + p.id + ' ' : '') + nm; };
  const inScroller = (e) => { let p = e.parentElement; while (p && p !== document.body) { const cs = getComputedStyle(p); if (/auto|scroll/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; p = p.parentElement; } return false; };
  document.querySelectorAll('main [id^="view-"]:not(.hidden) *, .modal:not(.hidden) *').forEach((e) => {
    if (!e.getClientRects().length) return; const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return;
    const tx = (e.tagName === 'INPUT' ? e.value : e.textContent || '').trim().replace(/\s+/g, ' '); if (tx.length < 2) return;
    const clipX = cs.overflowX === 'hidden' || cs.overflowX === 'clip', clipY = cs.overflowY === 'hidden' || cs.overflowY === 'clip';
    let why = '';
    if (e.tagName === 'INPUT') { if (!/checkbox|radio|file|date|month|time|hidden/.test(e.type) && tx.length <= 12 && e.scrollWidth > e.clientWidth + 2) why = '입력칸잘림'; } // 긴 주소 같은 입력칸은 원래 밀어서 보는 것 → 짧은 값(숫자 · 날짜)이 잘릴 때만
    else if (clipX && e.scrollWidth > e.clientWidth + 1) why = cs.textOverflow === 'ellipsis' ? '…' : '가로숨김';
    else if (clipY && e.scrollHeight > e.clientHeight + 2 && (cs.webkitLineClamp !== 'none' || e.children.length === 0)) why = '줄수숨김';
    else if (!e.children.length && !inScroller(e) && !(e.ownerSVGElement && e.getBoundingClientRect().right <= e.ownerSVGElement.getBoundingClientRect().right + 1)) { /* (S916) 그림(SVG) 안 글은 칸 너비가 없음 → 그림 밖으로 나갈 때만 */ const r = e.getBoundingClientRect(); if (r.width > 2 && (r.right > iw + 1 || r.left < -1)) why = '화면밖'; else if (cs.display !== 'inline' && cs.overflowX === 'visible' && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) why = '칸밖'; }
    if (!why) return; if ([...e.querySelectorAll('*')].some((c) => seen.has(c))) return; seen.add(e);
    out.push([why, name(e), tx.slice(0, 30)]); });
  document.querySelectorAll('main [id^="view-"]:not(.hidden) table.tk-ol.ol-hd').forEach((tb) => { if (!tb.getClientRects().length) return; /* 머리글이 있는 숫자 표만 (다른 한 줄 표는 상태가 아래 줄로 내려가는 것이 원래 모양) */ let n = 0, ex = '';
    [...tb.tBodies].forEach((bd) => [...bd.rows].forEach((r) => { if (r.classList.contains('tk-1') || r.classList.contains('ol-open')) return; const cs = [...r.cells].filter((c) => c.getClientRects().length); if (cs.length < 2) return;
      const k = cs.find((c) => c.classList.contains('ol-k')) || cs[0], kt = k.getBoundingClientRect(); if (cs.some((c) => (c.classList.contains('ol-n') || c.classList.contains('ol-s')) && c.getBoundingClientRect().top > kt.bottom - 2)) { n++; ex = ex || (r.textContent || '').trim().slice(0, 24); } }));
    if (n) out.push(['줄넘김', name(tb), ex]); });
  const m = {}; out.forEach((x) => { const k = x[0] + ' ' + x[1]; m[k] = m[k] || [0, x[2]]; m[k][0]++; }); return Object.entries(m).map(([k, v]) => k + ' ×' + v[0] + ' 「' + v[1] + '」'); };
const empty = () => { const v = document.querySelector('main [id^="view-"]:not(.hidden)'); if (!v) return false; const tbs = [...v.querySelectorAll('table')].filter((t) => t.getClientRects().length); return tbs.length > 0 && tbs.every((t) => ![...t.tBodies].some((bd) => [...bd.rows].some((r) => r.cells.length > 1))); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ko-KR' });
  const q = await ctx.newPage(); q.on('dialog', (d) => d.dismiss().catch(() => {}));
  await q.route('**/*', async (route) => { const rq = route.request(); if (rq.method() !== 'POST') return route.continue(); let j = null; try { j = JSON.parse(rq.postData() || ''); } catch (e) { j = null; }
    if (j && j.fn === 'adm_tiList') { const rs = await route.fetch(); let o = {}; try { o = await rs.json(); } catch (e) { o = {}; } o.out = TI; return route.fulfill({ response: rs, json: o }); }
    if (j && j.fn === 'adm_clsList') { const rs = await route.fetch(); let o = {}; try { o = await rs.json(); } catch (e) { o = {}; } o.out = FAKE; return route.fulfill({ response: rs, json: o }); } return route.continue(); });
  await q.goto('http://127.0.0.1:8772/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(6000);
  await q.evaluate(() => { const x = document.querySelector('#aInstMx'); x && x.click(); });
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null; const EMPTY = []; let SEEN = 0, shot = 0;
  const closeAll = () => q.evaluate(() => { document.querySelectorAll('.modal:not(.hidden)').forEach((m) => m.classList.add('hidden')); document.querySelectorAll('tr.ol-open').forEach((r) => r.classList.remove('ol-open')); });
  const check = async (label) => { SEEN++; const r = await q.evaluate(scan), w = await q.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    if (w[0] > w[1] + 1) r.unshift('화면밀림 ' + w.join('/')); if (await q.evaluate(empty)) EMPTY.push(label);
    if (r.length) { BAD += r.length; console.log('✗ ' + label + ' (' + r.length + ')'); r.forEach((l) => console.log('     ' + l)); await q.screenshot({ path: OUT + '/' + String(++shot).padStart(2, '0') + '_' + label.replace(/[^가-힣A-Za-z0-9]+/g, '_').slice(0, 40) + '.png' }); } else console.log('✓ ' + label); return r.length; };
  // 줄을 눌러 나오는 펼침 · 창
  const rows = async (label) => { const n = await q.evaluate(() => [...document.querySelectorAll('main [id^="view-"]:not(.hidden) table')].filter((t) => t.getClientRects().length).length);
    for (let i = 0; i < Math.min(n, 3); i++) { const did = await q.evaluate((i) => { const t = [...document.querySelectorAll('main [id^="view-"]:not(.hidden) table')].filter((t) => t.getClientRects().length)[i]; if (!t) return ''; const r = [...t.tBodies].reduce((a, bd) => a.concat([...bd.rows]), []).find((r) => r.cells.length > 1 && r.getClientRects().length); if (!r) return ''; const c = [...r.cells].find((c) => c.getClientRects().length && !c.querySelector('input,button,select,a')) || r; c.click(); return '1'; }, i);
      if (!did) continue; await q.waitForTimeout(900); const st = await q.evaluate(() => (document.querySelector('.modal:not(.hidden)') ? 'm' : document.querySelector('tr.ol-open') ? 'o' : ''));
      if (st) await check(label + ' › ' + (st === 'm' ? '줄 눌러 나온 창' : '줄 펼침') + (i ? ' ' + (i + 1) : '')); await closeAll(); await q.waitForTimeout(200); } };
  // 메뉴 안의 탭 줄 (.seg · …Tabs · .tabs)
  const TABSEL = 'main [id^="view-"]:not(.hidden) .seg, main [id^="view-"]:not(.hidden) [id$="Tabs"], main [id^="view-"]:not(.hidden) .tabs';
  const DONE = new Set(); // 이미 눌러 본 탭 줄 (탭을 누르면 새 탭 줄이 생기는 메뉴는 2단까지 들어감)
  const tabs = async (label, depth) => { depth = depth || 0;
    const bars = await q.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).map((x) => [...x.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 14))), TABSEL);
    for (let bi = 0; bi < Math.min(bars.length, 5); bi++) { const key = label.split(' › ')[0] + '|' + bars[bi].map((x) => x.replace(/[\d\s]+$/, '')).join(','); if (DONE.has(key) || !bars[bi].length) continue; DONE.add(key);
      for (let ti = 0; ti < Math.min(bars[bi].length, 12); ti++) {
        const ok = await q.evaluate(([s, names, ti]) => { const x = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).find((x) => [...x.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 14).replace(/[\d\s]+$/, '')).join(',') === names); const bt = x && [...x.querySelectorAll('button')].filter((b) => b.getClientRects().length)[ti]; if (!bt || bt.disabled) return false; bt.click(); return true; }, [TABSEL, bars[bi].map((x) => x.replace(/[\d\s]+$/, '')).join(','), ti]);
        if (!ok) continue; await q.waitForTimeout(1500); if (await q.evaluate(() => !!document.querySelector('.modal:not(.hidden)'))) { await check(label + ' › [' + bars[bi][ti] + '] 창'); await closeAll(); continue; }
        const l2 = label + ' › ' + bars[bi][ti]; await check(l2); await rows(l2); if (depth < 1) await tabs(l2, depth + 1); } } };
  // 탭 줄이 아닌 단추로 들어가는 화면 · 창 (메뉴 이름 정규식 → 누를 것)
  const EXTRA = [[/오늘 현황|^오늘$/, '.hm-tiles button', 6], [/정산서/, '#stMobList button', 1], [/직원급여/, '#view-payroll .tools button', 3], [/정산서|매입·매출$/, '#view-settle .tools button', 3], [/기사명단|^기사$/, '#view-drivers table tbody tr td.ol-k', 1], [/스케줄/, '#view-sched .smb-card button', 1], [/업무달력/, '#view-memo .cal-grid > *', 1]];
  const extra = async (label) => { for (const [re, sel, max] of EXTRA) { if (!re.test(label)) continue; const n = Math.min(max, await q.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).length, sel));
    for (let i = 0; i < n; i++) { const t = await q.evaluate(([s, i]) => { const x = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length)[i]; if (!x) return ''; x.click(); return (x.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 10) || '·'; }, [sel, i]); if (!t) continue; await q.waitForTimeout(1500);
      await check(label + ' › [' + t + '] 누름'); await rows(label + ' › [' + t + ']'); await closeAll(); await q.evaluate(() => { const bk = [...document.querySelectorAll('main [id^="view-"]:not(.hidden) button')].find((x) => x.getClientRects().length && /^(←|‹|◀)?\s*(목록|뒤로|돌아가기)/.test(x.textContent.trim())); bk && bk.click(); }); await q.waitForTimeout(500); } } };
  for (const [t, nm] of [['dash', '오늘'], ['mng', '스케줄'], ['drivers', '기사'], ['chk', '확인']]) { if (only && !only.test(nm)) continue; await q.evaluate((t) => document.querySelector('#mTab [data-mt="' + t + '"]').click(), t); await q.waitForTimeout(2200); await check(nm); await extra(nm); if (t !== 'mng') { await tabs(nm); await rows(nm); } }
  if (!only || only.test('종')) { await q.evaluate(() => { const x = document.querySelector('#abBtn'); x && x.click(); }); await q.waitForTimeout(800); await check('🔔 종 알림 목록'); await closeAll(); }
  await q.evaluate(() => document.querySelector('#mTab [data-mt="more"]').click()); await q.waitForTimeout(500); if (!only) await check('더보기');
  const L = await q.$$eval('#mmGroups button', (B) => B.map((x, i) => [i, x.textContent.trim()]));
  for (const [i, name] of L) {
    if (only && !only.test(name)) continue;
    await closeAll();
    await q.evaluate(() => { const m = document.querySelector('#mMore'); if (m.classList.contains('hidden')) document.querySelector('#mTab [data-mt="more"]').click(); });
    await q.waitForTimeout(300);
    await q.evaluate((i) => document.querySelectorAll('#mmGroups button')[i].click(), i); await q.waitForTimeout(2500);
    await check(name); await rows(name); await tabs(name); await extra(name);
  }
  await b.close();
  console.log('연 화면 ' + SEEN + '개 · 자료 없음(점검 안 된 표) ' + EMPTY.length + '개' + (EMPTY.length ? ': ' + EMPTY.join(' | ') : ''));
  console.log((BAD ? 'FAIL' : 'OK  ') + ' 밀림 · 잘림 ' + BAD + '곳'); if (BAD) process.exitCode = 1;
})();
