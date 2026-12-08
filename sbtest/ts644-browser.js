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
  await set('other', '50000-1000'); await p.dispatchEvent(sel('other'), 'focusout');
  const bc = await p.$eval(sel('other'), (x) => x.style.borderColor + '|' + x.value);
  dlg.length = 0; await p.click('#prSave'); await p.waitForTimeout(800);
  ok(/50000-1000/.test(bc) && /rgb\(192, 57, 43\)|#c0392b/.test(bc) && dlg.some((m) => /숫자를 확인/.test(m)), '5-2 숫자 사이 「-」(50000-1000)는 빨간 칸 · 저장 안 함 (예전: −5천만 원대로 읽음) ' + bc);
  // (S648) 일부만 지급 완료한 달: 남은 직원의 이체 파일 · 지급 완료 단추가 그대로 있어야 함 (예전: 첫 줄 상태만 봐서 사라짐)
  await ev(p, "var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; }; stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '둘째직원'; }).concat([{ name: '둘째직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-9', from: '2026-01' }])); var oa = requireAdmin_; requireAdmin_ = function () { return { name: 't' }; }; var L = adm_payList('x', '2026-05'); adm_paySave('x', '2026-05', L.rows, '확정', L.stamp); adm_payPaid('x', '2026-05', [L.rows[0].name], true, '2026-06-10', adm_payList('x', '2026-05').stamp); requireAdmin_ = oa; 'ok'");
  await p.evaluate(() => { const m = document.querySelector('#prMonth'); m.value = '2026-05'; m.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(3000);
  ok(await p.$('#prBulk') !== null && await p.$('#prPaid') !== null && await p.$('#prUnpaid') !== null && /지급 안 한 직원만/.test(await p.$eval('#prUndo', (x) => x.textContent).catch(() => '')), '5-3 일부 지급 완료 뒤에도 남은 직원 이체 파일 · 지급 완료 · 확정 풀기(지급 안 한 직원만) 단추 있음 ' + await p.$eval('#prCount', (x) => x.textContent));
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
