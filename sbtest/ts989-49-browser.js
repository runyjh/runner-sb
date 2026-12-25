// [S989-49] 계산서를 저장하는 사이 고친 금액이 창과 함께 사라지지 않음 (다시 저장하면 새 장이 아니라 그 계산서가 고쳐짐) · 급여 확정을 기다리는 동안은 칸이 잠김
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-49-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); q.on('dialog', (d) => d.accept().catch(() => {}));
  const sent = []; let refuse = 1; const pay = { name: '시험직원', status: '작성', kind: '3.3%', base: 3000000, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 90000, locTax: 9000, other: 0, ded: 99000, net: 2901000, warn: [] };
  await q.route(/functions\/v1\/api/, async (r) => {
    const d = JSON.parse(r.request().postData() || '{}'), fn = d.fn || '', out = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: o }) }).catch(() => {});
    if (/adm_tiSave|adm_paySave/.test(fn)) await new Promise((k) => setTimeout(k, 1200));
    if (fn === 'adm_tiSave') { sent.push(d.args.find((x) => x && x.items)); return out({ ok: true, id: 'T77D' }); }
    if (fn === 'adm_paySave') { if (refuse) { refuse = 0; return out({ ok: false, msg: '거절' }); } pay.status = '확정'; return out({ ok: true }); }
    if (fn === 'adm_payList') return out({ ok: true, saved: true, stamp: '1', rows: [pay], files: [] });
    return r.continue().catch(() => {});
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  await q.evaluate(() => { document.querySelector('#tiNew').click(); for (let e = document.querySelector('#tiEd'); e; e = e.parentElement) if (e.id !== 'tiModal') e.classList.remove('hidden'); });
  const P = q.locator('#tiEd [data-it="0.price"]'), hid = () => q.evaluate(() => document.querySelector('#tiModal').classList.contains('hidden')), save = () => q.evaluate(() => document.querySelector('#tiSave').click());
  await q.fill('#tiEd [data-it="0.name"]', '운송'); await P.fill('110000'); await save(); await q.waitForTimeout(200); await P.fill('220000'); await q.waitForTimeout(2000);
  t('저장하는 사이 고친 금액이 창에 남음', !(await hid()) && (await P.inputValue()) === '220000', [await hid(), await P.inputValue()]);
  await save(); await q.waitForTimeout(2000);
  t('다시 저장하면 같은 계산서를 고침 · 창 닫힘', sent.length === 2 && !sent[0].id && sent[1].id === 'T77D' && sent[1].items[0].price === 220000 && await hid(), sent.map((x) => [x.id, x.items[0].price]));
  const B = '[data-prk="base"]'; await q.evaluate(() => document.querySelector('.nav a[data-view="payroll"]').click()); await q.waitForSelector(B);
  await q.click('#prDone'); await q.waitForTimeout(300); t('확정 답을 기다리는 동안 칸이 잠김', !(await q.isEnabled(B))); await q.waitForTimeout(1600); t('거절되면 다시 칠 수 있음', await q.isEnabled(B));
  await q.click('#prDone'); await q.waitForTimeout(2200); t('확정됨', await q.locator(B).count() === 0 && /확정/.test(await q.innerText('#prTbl')));
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
