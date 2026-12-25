// [S989-65] 협상 단가 칸에 「.5」 를 쳐도 5 가 되지 않음 (점부터 칠 때 커서) · 준비: ts989-18-browser.js 와 같음
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let bad = 0;
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  await q.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await q.waitForTimeout(1500);
  await q.evaluate(() => document.querySelector('[data-rtv="fee"]').click()); await q.waitForSelector('#feRows [data-ngp]', { timeout: 15000 });
  for (const [keys, want] of [['.5', '0.5'], ['950', '950'], ['12.5', '12.5'], ['1..5', '1.5'], ['12345', '12345'], ['1234<', '123'], ['1234<56', '12356'], ['1050^><2', '2050'], ['1000^><2', '2000'], ['1234^>>9', '19234'], ['1234^a5', '51234'], ['1050^><>21', '2150'], ['1050^><>20', '2050']]) {
    await q.locator('#feRows [data-ngp]').first().focus(); await q.keyboard.press('Control+A'); await q.keyboard.press('Delete'); for (const c of keys) { await q.keyboard.press(({ '<': 'Backspace', '^': 'Home', '>': 'ArrowRight' })[c] || c); await q.waitForTimeout(50); }
    const v = await q.evaluate(() => document.querySelector('#feRows [data-ngp]').value.replace(/,/g, '')), nan = await q.evaluate(() => /NaN/.test(document.querySelector('#rtvFee').textContent)), ok = Number(v) === Number(want) && !nan; if (!ok) bad++;
    console.log((ok ? 'OK   ' : 'FAIL ') + keys + ' → ' + v + (nan ? ' NaN' : ''));
  }
  console.log(13 - bad + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})();
