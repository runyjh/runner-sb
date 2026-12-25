// [S989-21] 세금계산서 작성 창: 숫자 칸(수량 · 단가 · 합계금액 · 현금)을 천천히 이어 쳐도 숫자가 뒤섞이지 않음
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-21-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage();
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  await q.evaluate(() => document.querySelector('#tiNew').click()); await q.waitForSelector('#tiEd [data-it="0.price"]', { state: 'attached' });
  await q.evaluate(() => { for (let e = document.querySelector('#tiEd'); e; e = e.parentElement) { e.classList.remove('hidden'); } });
  for (const [k, n] of [['[data-it="0.price"]', '단가'], ['[data-it="1.total"]', '합계금액'], ['[data-tf="cash"]', '현금'], ['[data-it="0.name"]', '품목(글자 칸)']]) {
    const f = q.locator('#tiEd ' + k); await f.click(); await f.press('Control+a'); await q.keyboard.type('12'); await q.waitForTimeout(600); await q.keyboard.type('34'); await q.waitForTimeout(600);
    const v = await f.inputValue(); t(n + ' 12 … 34 → 1234', v === '1234', v);
  }
  for (const [k, p1, p2, want] of [['[data-it="0.price"]', '-', '110000', '-110000'], ['[data-it="0.qty"]', '1.', '5', '1.5'], ['[data-it="1.total"]', '-', '5500', '-5500']]) { // (S989-26)
    const f = q.locator('#tiEd ' + k); await f.click(); await f.press('Control+a'); await q.keyboard.type(p1); await q.waitForTimeout(600); await q.keyboard.type(p2); await q.waitForTimeout(600);
    const v = await f.inputValue(); t('「' + p1 + '」 치고 쉰 뒤 ' + p2 + ' → ' + want, v === want, v);
  }
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
