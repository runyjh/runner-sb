// [S989-20] 매입·매출 › 통장: 고친 분류를 저장하지 않고 다른 탭 · 메뉴로 가면 물어봄
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-20-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), asks = [];
  let yes = false; q.on('dialog', (d) => { asks.push(d.message()); (yes ? d.accept() : d.dismiss()).catch(() => {}); });
  const rows = [1, 2].map((i) => ({ key: 'k' + i, bankName: '시험통장', bank: '우리은행', date: '2026-11-0' + i, time: '', io: '출금', amt: 1000 * i, bal: 0, memo: '시험' + i, kind: '', cat: '미분류', refName: '', note: '', status: '미분류' }));
  await q.route(/functions\/v1\/api/, async (r) => {
    const fn = (JSON.parse(r.request().postData() || '{}').fn) || '';
    if (fn === 'adm_bankList') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: { ok: true, month: '2026-11', rows, sum: [], months: ['2026-11'], cats: ['미분류', '주유', '식대'] } }) });
    return r.continue();
  });
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view="settle"]')].find((a) => a.dataset.stGo === 'pnl').click()); await q.waitForTimeout(3000);
  const tab = (n) => q.evaluate((x) => document.querySelector('#stPnlTabs [data-pnl="' + x + '"]').click(), n);
  await tab('bank'); await q.waitForSelector('[data-bklcat="0"]', { timeout: 20000 });
  t('안 고쳤으면 안 물어봄', !asks.length, asks);
  await q.selectOption('[data-bklcat="0"]', '주유');
  await tab('pnl'); await q.waitForTimeout(400);
  t('다른 탭: 물어보고 「취소」면 그대로', asks.length === 1 && await q.inputValue('[data-bklcat="0"]') === '주유', asks);
  asks.length = 0; await q.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await q.waitForTimeout(400);
  t('다른 메뉴: 물어보고 「취소」면 그대로', asks.length === 1 && await q.locator('[data-bklcat="0"]').isVisible(), asks);
  asks.length = 0; yes = true; await tab('pnl'); await q.waitForTimeout(1000);
  t('「확인」이면 넘어감', asks.length === 1 && !(await q.locator('[data-bklcat="0"]').count()), asks);
  asks.length = 0; await tab('bank'); await q.waitForSelector('[data-bklcat="0"]'); await tab('pnl'); await q.waitForTimeout(400);
  t('버린 뒤에는 안 물어봄', !asks.length, asks);
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
