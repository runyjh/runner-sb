// [S989-19] 정산관리 표 편집: ① 쉼표 든 금액이 줄 추가 · 정렬 뒤 0 으로 보이지 않음 ② 검색 중에 추가한 새 줄이 보임
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-19-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage();
  q.on('dialog', (d) => d.accept().catch(() => {}));
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  await q.evaluate(() => [...document.querySelectorAll('.nav a[data-view="settle"]')][0].click()); await q.waitForTimeout(2500);
  await q.evaluate(() => document.querySelector('#stTabs [data-st="advance"]').click()); await q.waitForSelector('#edAdd', { timeout: 20000 });
  await q.click('#edAdd'); const row = () => q.locator('#stEditor tr[data-ri]').last();
  await row().locator('[data-k="name"]').fill('시험가'); await row().locator('[data-k="amt"]').fill('1,234,567');
  const n = await q.locator('#stEditor tr[data-ri]').count();
  await q.click('#edAdd'); await q.waitForTimeout(200);
  const v = await q.locator('#stEditor tr[data-ri="' + (n - 1) + '"] [data-k="amt"]').inputValue(); t('쉼표 든 금액이 그대로 보임', v === '1,234,567', v);
  await q.fill('#edQ', '시험가'); await q.waitForTimeout(200); await q.click('#edAdd'); await q.waitForTimeout(200);
  t('검색 중 추가한 줄이 보임', await row().isVisible() && await q.inputValue('#edQ') === '', await q.inputValue('#edQ'));
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
