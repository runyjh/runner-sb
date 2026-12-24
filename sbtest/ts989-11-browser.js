// S989-11 휴대폰 관리자 스케줄: ▶ 로 달을 옮기다 서버가 끊기면 보던 달로 돌아오고 줄도 눌러짐 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage(); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { const s = document.querySelector('#smbCamp'); s.value = [...s.options].find((o) => o.textContent === '군포1').value; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(1500);
  const head = () => p.evaluate(() => (document.querySelector('#sMobBox').innerText.match(/\d{4}년 ?\d+월|\d+월/) || [''])[0]);
  const h0 = await head(); await p.route('**/sbfake/**', (r) => r.abort());
  for (let i = 0; i < 4; i++) { await p.evaluate(() => document.querySelector('[data-smbmv="1"]').click()); await p.waitForTimeout(400); }
  await p.waitForTimeout(12000); const h1 = await head(); ok(!!h1, '1 끊긴 뒤 화면 ' + h0 + ' → ' + h1);
  await p.evaluate(() => { const x = document.querySelector('[data-smbrow]'); if (x) x.click(); }); await p.waitForTimeout(600);
  const pop = await p.evaluate(() => { const e = document.querySelector('#ceBody'); return e && e.getBoundingClientRect().width > 2 ? e.querySelector('.ce-h').textContent : ''; });
  ok(/\d+\/\d+ \(.\)/.test(pop) && +pop.match(/(\d+)\//)[1] === +h1.match(/(\d+)월/)[1], '2 줄을 누르면 그 달 날짜의 창이 열림 「' + pop + '」');
  await b.close(); })();
