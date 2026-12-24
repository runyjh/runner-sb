// S989-10 휴대폰 관리자 스케줄: ◀ 로 달을 옮기는 동안 옛 달 줄을 눌러도 날짜 없는 입력 창(0/0)이 안 열림 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = document.querySelector('#smbCamp'); s.value = [...s.options].find((o) => o.textContent === '군포1').value; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(1500);
  const pop = () => p.evaluate(() => { const e = document.querySelector('#ceBody'); return e && e.getBoundingClientRect().width > 2 ? e.querySelector('.ce-h').textContent : ''; });
  const r1 = await p.evaluate(() => { const has = !!document.querySelector('[data-smbrow]'); document.querySelector('[data-smbmv="-1"]').click(); const x = document.querySelector('[data-smbrow]'); if (x) x.click(); return { has: has, still: !!x }; });
  ok(r1.has && r1.still, '1 ◀ 를 누른 바로 뒤에는 옛 달 줄이 아직 보임'); const t1 = await pop(); ok(!t1, '2 그때 줄을 눌러도 입력 창이 안 열림 「' + t1 + '」');
  await p.waitForTimeout(3500); await p.evaluate(() => { const x = document.querySelector('[data-ceclose]'); if (x) x.click(); document.querySelector('[data-smbrow]').click(); }); await p.waitForTimeout(500);
  const t2 = await pop(); ok(/\d+\/\d+ \(.\)/.test(t2) && !/undefined|0\/0/.test(t2), '3 새 달이 오면 줄을 눌러 날짜 있는 창이 열림 「' + t2 + '」');
  await b.close(); })();
