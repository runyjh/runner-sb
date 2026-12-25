// (S999) 스케줄 용차 칸: 입력 창에서 노선 · 건당 부담 → 저장 → 칸 표시 · 미입차 줄
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 빌드한 사본을 SB_OUT 으로 _uisrv.js 실행 → node sbtest/ts999-browser.js (SHOTS=폴더 면 화면 저장)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts999-setup.txt', 'utf8'));
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="schedule"]') || document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#sGrid td.c', { timeout: 20000 }); await p.waitForTimeout(1500);
  const cell = (name) => p.evaluate(([name, dt]) => { const th = [...document.querySelectorAll('#sGrid tbody tr')].find((tr) => tr.innerText.trim().startsWith(name)); if (!th) return null; const md = dt.slice(5).split('-').map(Number).join('/'); const heads = [...document.querySelectorAll('#sGrid thead th')].map((x) => x.innerText.replace(/\s+/g, ' ')); const c = heads.filter((h) => /\d+\/\d+/.test(h)).findIndex((h) => h.includes(md)); const td = th.querySelector('td.c[data-c="' + c + '"]'); return td ? { r: td.dataset.r, c: td.dataset.c, t: td.innerText.replace(/\s+/g, ' ') } : { heads }; }, [name, S.dt]);
  const open = async (name) => { const at = await cell(name); if (!at || !at.r) { console.log('cell?', JSON.stringify(at)); return; } await p.dblclick('#sGrid td.c[data-r="' + at.r + '"][data-c="' + at.c + '"]'); await p.waitForSelector('#ceModal:not(.hidden)'); await p.waitForTimeout(300); };
  await open(S.names[0]);
  await p.click('#ceBody [data-cest="용차"], #ceBody [data-cegrp="용차"]'); await p.waitForTimeout(300);
  await p.click('#ceBody [data-ceyv="용차"]'); await p.waitForTimeout(300);
  await p.fill('#ceYr', '527AB'); await p.waitForTimeout(300);
  await p.fill('[data-ceys="' + S.names[0] + '"]', '100'); await p.fill('[data-ceys="' + S.names[1] + '"]', '50'); await p.waitForTimeout(300);
  const s1 = await p.evaluate(() => document.querySelector('#ceBody').innerText.replace(/\s+/g, ' '));
  ok(/부담 \(건당\)/.test(s1) && /100원/.test(s1) && /50원/.test(s1), '1 노선을 적으면 건당 부담 칸 · 아래에 100원 · 50원');
  if (shots) await (await p.$('#ceModal .m-box')).screenshot({ path: shots + '/S999_입력창.png' });
  const btn = await p.evaluate(() => [...document.querySelectorAll('#ceBody button')].map((x) => x.textContent.trim()).filter((t) => /저장|등록|확인/.test(t)));
  await p.locator('#ceBody button', { hasText: btn[btn.length - 1] }).last().click(); await p.waitForTimeout(3500);
  const c1 = await cell(S.names[0]);
  ok(c1 && /용차/.test(c1.t) && /527AB/.test(c1.t) && !/100|50 |원/.test(c1.t), '2 칸에는 용차 + 노선만 (금액 없음): ' + (c1 && c1.t));
  const lines = await evq("JSON.stringify(stlRead_('stl_yongcha').filter(function (r) { return r.date; }).map(function (r) { return r.payer + ':' + r.unitCut + ':' + r.route; }))");
  ok(lines.length === 2, '3 정산 줄 두 개 ' + lines.join(', '));
  const pl = await p.evaluate(() => [...document.querySelectorAll('#sGrid tr.calc.mi .cc-sub')].map((x) => x.textContent).filter((t) => /🚚/.test(t)));
  ok(pl.some((x) => /527AB/.test(x) && /용차/.test(x)) && !pl.some((x) => /원/.test(x)), '4 미입차 줄 아래 안내: ' + pl.join(' | '));
  const o1 = await cell(S.names[1]);
  ok(o1 && /추가휴무/.test(o1.t) && !/⚠/.test(o1.t), '7 노선 주인 칸에 ⚠ 없음: ' + (o1 && o1.t));
  if (shots) await p.screenshot({ path: shots + '/S999_스케줄.png' });
  await open(S.names[0]);
  const s2 = await p.evaluate(([a, b]) => [document.querySelector('#ceYr').value, document.querySelector('[data-ceys="' + a + '"]').value, document.querySelector('[data-ceys="' + b + '"]').value], S.names);
  ok(s2.join() === '527AB,100,50', '5 다시 열면 그대로 ' + s2.join());
  await p.fill('#ceYr', '군포2 527AB'); await p.waitForTimeout(400);
  const s3 = await p.evaluate(([a, b]) => [a, b].map((n) => { const e = document.querySelector('[data-ceys="' + n + '"]'); return e ? e.value : ''; }), S.names);
  ok(s3.join('') === '', '8 다른 캠프의 같은 번호로 바꾸면 예전 부담 금액을 비움 ' + JSON.stringify(s3));
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
