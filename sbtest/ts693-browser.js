// (S693) 기사 스케줄 점검 칩(앞으로 미입차 · 지난 것 · 중복 · 확인 필요 …): 표 위에 펼치지 않고 팝업으로 — 표가 밀리지 않음 · ✕/Esc/배경으로 닫힘 · 줄을 누르면 닫고 그 칸으로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(5000);
  const top = () => p.evaluate(() => Math.round(document.querySelector('#sWrap').getBoundingClientRect().top));
  const st = () => p.evaluate(() => { const x = document.querySelector('#sChkBox'), k = document.querySelector('#sChkBk'), cs = getComputedStyle(x); return { open: !x.classList.contains('hidden'), pop: x.classList.contains('pop'), pos: cs.position, bk: !k.classList.contains('hidden'), h: (x.querySelector('.chk-h b') || {}).textContent || '', n: (x.querySelector('.chk-h i') || {}).textContent || '', w: Math.round(x.getBoundingClientRect().width) }; });
  const chips = await p.$$eval('#sChk [data-chk]:not([disabled])', (a) => a.map((x) => x.dataset.chk + (x.dataset.chkmt ? ':' + x.dataset.chkmt : '')));
  ok(chips.length > 0, '1 누를 수 있는 점검 칩 ' + chips.join(' '));
  const t0 = await top();
  await p.evaluate(() => document.querySelector('#sChk [data-chk]:not([disabled])').click()); /* (S697) 다른 날짜 목록 안 */ await p.waitForTimeout(300);
  const s1 = await st(), t1 = await top();
  ok(s1.open && s1.pop && s1.pos === 'fixed' && s1.bk && !!s1.h, '2 칩을 누르면 팝업 (제목 「' + s1.h + '」 ' + s1.n + ' · 폭 ' + s1.w + ')');
  ok(t0 === t1, '3 스케줄 표가 아래로 밀리지 않음 (' + t0 + ' → ' + t1 + ')');
  if (shots) await p.screenshot({ path: shots + '/S693_팝업.png' });
  await p.click('#sChkBox [data-chkx]'); await p.waitForTimeout(200);
  ok(!(await st()).open && !(await st()).bk, '4 ✕ 로 닫힘');
  await p.evaluate(() => document.querySelector('#sChk [data-chk]:not([disabled])').click()); /* (S697) 다른 날짜 목록 안 */ await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!(await st()).open, '5 Esc 로 닫힘');
  await p.evaluate(() => document.querySelector('#sChk [data-chk]:not([disabled])').click()); /* (S697) 다른 날짜 목록 안 */ await p.waitForTimeout(200); await p.mouse.click(20, 20); await p.waitForTimeout(200);
  ok(!(await st()).open, '6 배경을 누르면 닫힘');
  await p.evaluate(() => document.querySelector('#sChk [data-chk]:not([disabled])').click()); /* (S697) 다른 날짜 목록 안 */ await p.waitForTimeout(200);
  const go = await p.$('#sChkBox [data-chkgo]');
  if (go) { await go.click(); await p.waitForTimeout(400); const fl = await p.evaluate(() => !!document.querySelector('#sGrid .flash')); ok(!(await st()).open && fl, '7 줄을 누르면 팝업이 닫히고 그 칸으로 이동 (깜빡임 ' + fl + ')'); } else ok(true, '7 (이동할 줄 없음 — 건너뜀)');
  // 칩마다 열어 보기 (오류 없이 · 제목 다름)
  const heads = [];
  for (let i = 0; i < chips.length; i++) { await p.evaluate((i) => document.querySelectorAll('#sChk [data-chk]:not([disabled])')[i].click(), i); await p.waitForTimeout(200); const s = await st(); heads.push(s.h + (s.open ? '' : '(안 열림)')); if (shots && /지난 것/.test(s.h)) await p.screenshot({ path: shots + '/S693_지난것.png' }); await p.keyboard.press('Escape'); await p.waitForTimeout(150); }
  ok(heads.every((h) => h && !/안 열림/.test(h)), '8 칩마다 팝업 제목: ' + heads.join(' · '));
  // 휴대폰 폭: 전체 화면
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(300);
  const vis = await p.evaluate(() => { const c = document.querySelector('#sChk [data-chk]:not([disabled])'); return !!c && c.getClientRects().length > 0; });
  if (vis) { await p.evaluate(() => document.querySelector('#sChk [data-chk]:not([disabled])').click()); /* (S697) 다른 날짜 목록 안 */ await p.waitForTimeout(200); const s = await st(); ok(s.open && s.w === 800, '9 좁은 화면: 전체 폭 팝업 (' + s.w + ')'); await p.keyboard.press('Escape'); } else ok(true, '9 (좁은 화면에서는 칩 줄이 없음 — 건너뜀)');
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
