// [S989-75] 배송가이드: 직접 적은 이름은 노선을 골라도 그대로 · 비었거나 자동으로 만든 이름은 노선 이름으로 : PORT= node sbtest/ts989-75-browser.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let bad = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
  q.on('dialog', (d) => d.accept().catch(() => {}));
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  await q.evaluate(() => document.querySelector('[data-view="rtplan"]').click()); await q.waitForFunction(() => document.querySelectorAll('#gdRoute option').length > 3, null, { timeout: 15000 });
  const op = await q.$$eval('#gdRoute option', (o) => o.filter((x) => x.value).slice(0, 4).map((x) => [x.value, x.dataset.nm])), nm = () => q.inputValue('#gdName');
  await q.selectOption('#gdRoute', op[1][0]); ok(await nm() === op[1][1], '빈 이름 → 노선 이름 ' + await nm());
  await q.selectOption('#gdRoute', op[2][0]); ok(await nm() === op[2][1], '자동 이름은 따라 바뀜 ' + await nm());
  await q.evaluate(() => document.querySelector('[data-view="home"], [data-view="dash"]').click()); await q.reload(); await q.waitForTimeout(4000);
  await q.evaluate(() => document.querySelector('[data-view="rtplan"]').click()); await q.waitForFunction(() => document.querySelectorAll('#gdRoute option').length > 3, null, { timeout: 15000 });
  await q.fill('#gdName', '정문 들어가는 길'); await q.selectOption('#gdRoute', op[1][0]); ok(await nm() === '정문 들어가는 길', '직접 적은 이름 그대로 ' + await nm());
  await q.fill('#gdName', ''); await q.selectOption('#gdRoute', op[2][0]); ok(await nm() === op[2][1], '이름을 비우고 고르면 노선 이름 ' + await nm());
  console.log(n - bad + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})();
