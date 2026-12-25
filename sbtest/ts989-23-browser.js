// [S989-23] 저장하지 않은 입력이 다른 메뉴 · 탭에 다녀오면 말없이 지워지지 않음: 직원 급여 금액 · 설정 › 품앗이 단가 · 설정 › 자료 제출
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-23-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage();
  let base = 3000000, down = false;
  const row = () => ({ name: '시험직원', status: '작성', kind: '근로소득', base, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0, ded: 0, net: base, warn: [] });
  await q.route(/functions\/v1\/api/, async (r) => {
    const fn = (JSON.parse(r.request().postData() || '{}').fn) || '', out = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: o }) });
    if (fn === 'adm_payList') return out(down ? { ok: false, msg: '시험 실패' } : { ok: true, saved: true, stamp: '1', rows: [row()], files: [] });
    if (fn === 'adm_paySave') { base = JSON.parse(r.request().postData()).args.find((a) => Array.isArray(a))[0].base; return out({ ok: true }); }
    return r.continue();
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  const go = async (v) => { await q.evaluate((x) => document.querySelector('.nav a[data-view="' + x + '"]').click(), v); await q.waitForTimeout(900); };
  const P = '[data-prk="base"]', val = (s) => q.inputValue(s).catch(() => null);
  await go('payroll'); await q.waitForSelector(P); await q.fill(P, '3300000'); await go('route'); await go('payroll');
  t('급여: 다른 메뉴에 다녀와도 친 금액 그대로', String(await val(P)).replace(/,/g, '') === '3300000', await val(P));
  t('급여: 합계도 친 금액으로', /3,300,000/.test(await q.innerText('[data-prt="net"]')));
  down = true; await go('route'); await go('payroll'); down = false; await go('route'); await go('payroll');
  t('급여: 한 번 못 불러왔다가 다시 와도 그대로', String(await val(P)).replace(/,/g, '') === '3300000', await val(P));
  await q.click('#prSave'); await q.waitForTimeout(900); await go('route'); base = 3500000; await go('payroll');
  t('급여: 저장한 뒤에는 서버 값', await val(P) === '3,500,000', await val(P));
  const tab = async (k) => { await q.evaluate((x) => document.querySelector('#cfgTabs [data-cfgt="' + x + '"]').click(), k); await q.waitForTimeout(900); };
  await go('uiset'); await tab('pm'); const W = '#cfgPm [data-cpm="price"]'; await q.waitForSelector(W); const w0 = await val(W);
  await q.fill(W, '1234'); await tab('view'); await tab('pm');
  t('품앗이 단가: 다른 탭에 다녀와도 그대로', await val(W) === '1234', await val(W));
  await q.fill(W, w0); await tab('view'); await tab('pm'); t('품앗이 단가: 되돌리면 원래 값', await val(W) === w0, await val(W));
  await tab('doc'); const N = '#cfgDoc [data-dqcf="name"]'; await q.waitForSelector(N); await q.fill(N, '시험서류'); await tab('view'); await tab('doc');
  t('자료 제출: 다른 탭에 다녀와도 그대로 · [저장] 켜짐', await val(N) === '시험서류' && await q.isEnabled('#dqcSave'), await val(N));
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
