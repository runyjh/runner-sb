// (S804) 품앗이 일감 창 「📝 이 품앗이로 이슈 등록」 → 이슈 등록 창 (받은 기사 · 그 날짜 · 그 품앗이 노선이 골라져 있음)
//  ts786-setup.txt 를 같이 씀
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 빌드한 사본을 SB_OUT 으로 _uisrv.js 실행 → node sbtest/ts786-browser.js (SHOTS=폴더 면 화면 저장)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts786-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="pumasi"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#paRows [data-pa="PJC1"]', { timeout: 15000 });
  await p.click('#paRows [data-pa="PJC1"] td:nth-child(3)');
  await p.waitForSelector('[data-paiss]', { timeout: 15000 });
  await p.click('[data-paiss]');
  await p.waitForSelector('#isModal:not(.hidden)', { timeout: 15000 }); await p.waitForTimeout(2500);
  const s1 = await p.evaluate(() => ({ pa: document.querySelector('#paModal').classList.contains('hidden'), drv: document.querySelector('#isMDrv').value, date: document.querySelector('#isMDate').value, on: [...document.querySelectorAll('#isMPm [data-pmsrc].on')].map((b) => b.dataset.pmsrc).join(','), title: document.querySelector('#isMTitle').textContent }));
  ok(s1.pa, '1 일감 창은 닫힘');
  ok(s1.drv === S.ids[1] && /^\d{4}-\d{2}-\d{2}$/.test(s1.date), '2 받은 기사 · 날짜 미리 채움 ' + JSON.stringify(s1));
  ok(s1.on === 'PJC1', '3 그 품앗이 노선이 골라져 있음 (' + s1.on + ')');
  if (shots) await (await p.$('#isModal .m-box')).screenshot({ path: shots + '/S804_이슈등록.png' });
  ok(!errs.length, '4 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
