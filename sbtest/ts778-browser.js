// (S783: 글자가 「연속 근무 7일+ N」·「연속 N일」·「연속7일+ N」로 바뀜)
// S778 화면: 일~토 한 주 근무 경고 — 보는 주와 상관없이 점검 줄 「주 7일 N」 칩 · 누르면 그 주로 가서 칸 반짝 · 칸에 빨간 「주7일」
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 /__eval 로 첫 기사에 12/27~1/2 7일 출근을 넣은 뒤 실행 (오늘 = 12/13 주)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('#sWk7', { timeout: 30000 }).catch(() => null);
  await p.waitForTimeout(1500);
  const s1 = await p.evaluate(() => ({ chip: (document.querySelector('#sWk7') || {}).textContent || '', title: (document.querySelector('#sWk7') || {}).title || '', from: document.querySelector('#sDate').value, n: document.querySelectorAll('td.c.wk7').length }));
  ok(/연속 근무 7일\+/.test(s1.chip) && /1/.test(s1.chip) && s1.n === 0, '1 다른 주를 보는데도 칩이 보임 · 이 주 칸 표시 없음 ' + JSON.stringify(s1));
  ok(/12\/27\(일\)~1\/2\(토\) 7일 근무/.test(s1.title), '2 칩 설명 ' + s1.title.split('\n')[1]);
  if (process.env.SHOT) await (await p.$('#sChk')).screenshot({ path: process.env.SHOT + '_1_칩.png' });
  await p.$eval('#sWk7', (x) => x.click());
  await p.waitForFunction(() => document.querySelector('#sDate').value === '2026-12-27', null, { timeout: 30000 }).catch(() => null);
  await p.waitForSelector('td.c.wk7', { timeout: 30000 }).catch(() => null); await p.waitForTimeout(1200);
  const s2 = await p.evaluate(() => { const td = document.querySelector('td.c.wk7'); const r = td ? td.getBoundingClientRect() : null; return { from: document.querySelector('#sDate').value, n: document.querySelectorAll('td.c.wk7').length, b: td ? (td.querySelector('.wk-b') || {}).textContent : '', t: td ? (td.querySelector('.wk-b') || {}).title : '', flash: !!document.querySelector('td.c.wk7.flash'), vis: r ? r.top >= 0 && r.top < innerHeight : false }; });
  ok(s2.from === '2026-12-27' && s2.n === 1 && s2.b === '연속 7일' && s2.flash && s2.vis, '3 누르면 그 주로 · 1/2 칸 빨간 「주 7일」 · 반짝 ' + JSON.stringify(s2));
  ok(/6일까지/.test(s2.t), '4 칸 설명 ' + s2.t);
  const s3 = await p.evaluate(() => { const t = document.querySelector('#sGrid th.dc .tg-wk'); return t ? { txt: t.textContent, col: t.closest('th').textContent, title: t.title } : null; });
  ok(s3 && /연속7일\+ 1/.test(s3.txt) && /1\/2/.test(s3.col), '4b 날짜 머리 「⚠ 주7일 1」 (품앗이 🤝 처럼) ' + JSON.stringify(s3 && [s3.txt, s3.col]));
  await p.evaluate(() => { document.querySelectorAll('td.flash').forEach((x) => x.classList.remove('flash')); document.querySelector('#sGrid th.dc .tg-wk').click(); }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.querySelector('td.c.wk7.flash')), '4c 머리 표시 누르면 그 칸 반짝');
  if (process.env.SHOT) { await p.screenshot({ path: process.env.SHOT + '_2_그주.png' }); }
  ok(!errs.length, '5 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
