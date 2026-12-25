// [S989-74·76] 설정 › 프레시백: 적던 서베이 링크 · 업체명 · 연락처가 범위 저장 · 저장 실패 · 다시 읽기 뒤에도 남음 · 저장되면 서버 값으로 : PORT= node sbtest/ts989-74-browser.js (준비: ts989-65-browser.js 와 같음)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let bad = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  await q.evaluate(() => document.querySelector('[data-view="uiset"]').click()); await q.waitForTimeout(800);
  await q.evaluate(() => document.querySelector('#cfgTabs [data-cfgt="fb"]').click()); await q.waitForSelector('#cfbpTel:not([disabled])', { timeout: 15000 }); await q.waitForTimeout(1500);
  const v = () => q.evaluate(() => ['cfbpLink', 'cfbpCo', 'cfbpTel'].map((i) => document.getElementById(i).value).join('|'));
  await q.fill('#cfbpLink', 'forms.gle/abc'); await q.fill('#cfbpCo', '러너시험'); await q.fill('#cfbpTel', '010-1234-5678');
  await q.selectOption('[data-cfbp="scope"]', 'mine'); await q.waitForTimeout(1500);
  ok(await v() === 'forms.gle/abc|러너시험|010-1234-5678', '범위를 바꿔도 그대로 ' + await v());
  await q.click('[data-cfbpsv="save"]'); await q.waitForTimeout(2500); ok(await v() === 'forms.gle/abc|러너시험|010-1234-5678', '서베이를 못 읽어 실패해도 그대로 ' + await v());
  await q.fill('#cfbpLink', ''); await q.fill('#cfbpTel', '010-1111-2222'); await q.click('[data-cfbpsv="save"]'); await q.waitForTimeout(2500); ok(/\|010-1111-2222$/.test(await v()), '저장 뒤 서버 값 ' + await v());
  await q.selectOption('[data-cfbp="scope"]', 'camp'); await q.waitForTimeout(1500); ok(/\|010-1111-2222$/.test(await v()), '저장한 값 유지 ' + await v());
  // (S989-76) 되돌려 적으면 초안이 남지 않음 · 저장을 기다리는 동안 더 적은 글자는 남음
  await q.click('#cfbpTel'); await q.keyboard.press('End'); await q.keyboard.type('9'); await q.keyboard.press('Backspace');
  ok(await q.evaluate(() => document.getElementById('cfbpTel').value) === '010-1111-2222', '되돌려 적음');
  await q.route('**/*', async (r) => { if ((r.request().postData() || '').includes('adm_fbpForm')) await new Promise((x) => setTimeout(x, 1200)); await r.continue(); });
  await q.fill('#cfbpCo', '가온'); await q.click('[data-cfbpsv="save"]'); await q.waitForTimeout(300); await q.fill('#cfbpTel', '010-3333-4444'); await q.waitForTimeout(4000);
  ok(/\|가온\|010-3333-4444$/.test(await v()), '저장을 기다리는 동안 적은 연락처 남음 ' + await v());
  console.log(n - bad + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})();
