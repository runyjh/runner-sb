// S644 직원 급여 화면 (Gemini 검토 반영): 휴대폰 메뉴 · 마이너스 공제(연말정산 환급) · 합계 줄 바로 계산
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const T0 = Date.now(), step = (m) => console.log('…', ((Date.now() - T0) / 1000).toFixed(1) + 's', m);
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  const dlg = []; p.on('dialog', (d) => { dlg.push(d.message()); return d.type() === 'prompt' ? d.accept('2026-12-10') : d.accept(); });
  step('start'); await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); step('sb login');
  await ev(p, "if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); if (!props_().ROOT_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('ROOT_FOLDER_ID', DriveApp.createFolder('루트').getId()); } var L = stlRead_('stl_staff'); stlWriteAll_('stl_staff', L.filter(function (r) { return r.name !== '화면직원'; }).concat([{ name: '화면직원', kind: '근로소득', related: 'Y', pay: '2300000', bank: '우리', account: '1002-111-222333', from: '2026-01' }])); 'ok'");
  step('seeded'); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  step('logged in');
  ok(await p.$('#mMore [data-mmv="payroll"]') !== null, '1 휴대폰 「더보기」 메뉴에도 직원 급여');
  await p.evaluate(() => document.querySelector('.nav a[data-view="payroll"]').click());
  await p.evaluate(() => { const m = document.querySelector('#prMonth'); m.value = '2026-04'; m.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(3000);
  await p.waitForSelector('#prTbl [data-pri]', { timeout: 20000 });
  const row = (await p.$$eval('#prTbl [data-pri]', (rs) => rs.map((r) => r.innerText))).findIndex((t) => /화면직원/.test(t));
  const sel = (k) => '#prTbl [data-pri="' + row + '"] [data-prk="' + k + '"]';
  const set = async (k, v) => { await p.fill(sel(k), String(v)); await p.dispatchEvent(sel(k), 'input'); };
  await set('base', 2300000); await set('free', 0); await set('health', 100000); await set('incTax', '0-50000'); /* (S645) 0 뒤에 - 를 쳐도 */
  const net = await p.$eval('#prTbl [data-pri="' + row + '"] [data-prnet]', (x) => x.textContent);
  const tot = await p.$eval('#prTbl [data-prt="net"]', (x) => x.textContent);
  ok(net === '2,250,000', '2 소득세 마이너스(환급)를 실지급에 더함: ' + net);
  ok(tot === net, '3 합계 줄도 바로 바뀜: ' + tot);
  await p.dispatchEvent(sel('incTax'), 'focusout');
  ok(await p.$eval(sel('incTax'), (x) => x.value) === '-50,000', '4 칸을 나가도 「-」가 남음');
  await p.click('#prSave'); await p.waitForTimeout(2500);
  const v2 = await p.$eval(sel('incTax'), (x) => x.value).catch(() => '');
  ok(v2 === '-50,000', '5 저장 뒤 다시 불러도 -50,000 ' + v2);
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
