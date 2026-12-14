// (S705) 정산관리 경고 「✂ 건수 넣기」 창: 기사별 건수 · 합계 = 쿠팡 건수일 때만 저장 · 저장 뒤 다시 계산
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 로 빌드한 사본을 SB_OUT 으로 _uisrv.js 실행 → node sbtest/ts705-browser.js (SHOTS=폴더 면 화면 저장)
const fs = require('fs');
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(fs.readFileSync(__dirname + '/ts705-setup.txt', 'utf8'));
  if (S.err || !S.im || !S.im.ok) { console.log('ERR', S.err || JSON.stringify(S.im)); process.exitCode = 1; return; }
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="settle"]:not([data-st-go])'); const g = a.closest('.ng'); if (g && !g.classList.contains('open') && g.querySelector('.ngh')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(2500); await p.evaluate(() => { const t = document.querySelector('#stSteps [data-step="check"]'); if (t) t.click(); });
  await p.waitForSelector('#stWarn [data-pms]', { timeout: 20000 }).catch(() => null);
  const btn = await p.$('#stWarn [data-pms]');
  ok(!!btn, '1 정산 경고에 [✂ 건수 넣기] 버튼');
  if (!btn) { console.log(await p.evaluate(() => ({ w: document.querySelector('#stWarn').innerHTML.slice(0, 300), view: [...document.querySelectorAll('.view:not(.hidden)')].map((x) => x.id).join(), mon: (document.querySelector('#stMonth') || {}).value, errs: 0 }))); console.log(errs.join(' | ')); await b.close(); return; }
  await p.evaluate(() => { const x = document.querySelector('#stWarn [data-pms]'); const d = x.closest('details'); if (d) d.open = true; x.scrollIntoView(); });
  await p.click('#stWarn [data-pms]');
  await p.waitForSelector('#spqModal:not(.hidden)', { timeout: 5000 });
  const s1 = await p.evaluate(() => ({ body: document.querySelector('#spqBody').innerText.replace(/\s+/g, ' '), n: document.querySelectorAll('#spqBody input[data-d]').length, dis: document.querySelector('#spqGo').disabled, foc: document.activeElement && document.activeElement.matches('#spqBody input') }));
  ok(s1.n === 2 && /527B/.test(s1.body) && /300건/.test(s1.body) && s1.dis && s1.foc, '2 창: 기사 2칸 · 527B 쿠팡 300건 · 저장 잠김 · 첫 칸 커서 ' + s1.body.slice(0, 120));
  const ins = await p.$$('#spqBody input[data-d]');
  await ins[0].fill('200'); await ins[1].fill('50');
  const s2 = await p.evaluate(() => ({ sum: document.querySelector('#spqSum').textContent, dis: document.querySelector('#spqGo').disabled }));
  ok(/250/.test(s2.sum) && /50건 모자람/.test(s2.sum) && s2.dis, '3 합계 250 → 「50건 모자람」 · 저장 잠김 ' + s2.sum);
  await ins[1].fill('1x');
  const s3 = await p.evaluate(() => ({ sum: document.querySelector('#spqSum').textContent, dis: document.querySelector('#spqGo').disabled }));
  ok(/숫자/.test(s3.sum) && s3.dis, '4 숫자 아니면 잠김 ' + s3.sum);
  await ins[1].fill('100');
  const s4 = await p.evaluate(() => ({ sum: document.querySelector('#spqSum').textContent, dis: document.querySelector('#spqGo').disabled }));
  ok(/✓/.test(s4.sum) && !s4.dis, '5 합계 300 = 쿠팡 → ✓ · 저장 켜짐 ' + s4.sum);
  if (shots) await p.screenshot({ path: shots + '/S705_건수넣기창.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(await p.$eval('#spqModal', (e) => e.classList.contains('hidden')), '6 Esc 로 닫힘 (저장 안 함)');
  await p.click('#stWarn [data-pms]'); await p.waitForSelector('#spqModal:not(.hidden)');
  const ins2 = await p.$$('#spqBody input[data-d]');
  await ins2[0].fill('200'); await ins2[1].fill('100'); await p.click('#spqGo');
  await p.waitForSelector('#spqModal.hidden', { state: 'attached', timeout: 15000 }).catch(() => null);
  await p.waitForTimeout(3000);
  const q = await evq("JSON.stringify(stlRead_('stl_pmsplit').map(function (u) { return u.name + ':' + u.qty; }))");
  ok(Array.isArray(q) && q.join() === S.names[0] + ':200,' + S.names[1] + ':100', '7 저장 → 기록 ' + JSON.stringify(q));
  const left = await p.$('#stWarn [data-pmk="pmSplit"]'), fix = await p.$('#stWarn [data-pmk="pmSplitDone"]');
  ok(!left && !!fix, '8 다시 계산 뒤 「건수 넣기」 경고 사라지고 「건수 고치기」 줄로 남음');
  if (fix) { await p.evaluate(() => { const x = document.querySelector('#stWarn [data-pmk="pmSplitDone"]'); const d = x.closest('details'); if (d) d.open = true; }); await p.click('#stWarn [data-pmk="pmSplitDone"]'); await p.waitForSelector('#spqModal:not(.hidden)', { timeout: 5000 });
    const v = await p.$$eval('#spqBody input[data-d]', (a) => a.map((x) => x.value).join()); ok(v === '200,100', '8b 고치기 창에 넣은 건수 그대로 ' + v); await p.keyboard.press('Escape'); }
  ok(!errs.length, '9 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})();
