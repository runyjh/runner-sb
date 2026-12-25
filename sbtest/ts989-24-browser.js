// [S989-24] 날짜 · 시각 칸을 글쇠로 치면 덜 친 값이 저장되지 않음 · 이슈 등록에서 지난 날짜를 고르면 종료일도 같이
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-24-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(), saves = [];
  q.on('request', (r) => { const d = r.postData() || ''; if (/adm_appCfgSet/.test(d)) saves.push((d.match(/rmHm":"([\d:]+)/) || [])[1]); });
  q.on('dialog', (d) => d.accept().catch(() => {}));
  await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 });
  const go = (v) => q.evaluate((x) => document.querySelector('.nav a[data-view="' + x + '"]').click(), v), H = '#cfgSchHm';
  await go('uiset'); await q.waitForTimeout(800); await q.evaluate(() => document.querySelector('#cfgTabs [data-cfgt="app"]').click()); await q.waitForSelector(H); await q.waitForTimeout(1000);
  const type = async (s) => { await q.locator(H).focus(); for (const k of s) { await q.keyboard.press(k); await q.waitForTimeout(200); } };
  await type(['P', '0', '6', '3', '0']);
  t('치는 동안 저장하지 않음', !saves.length && await q.inputValue(H) === '18:30', [saves, await q.inputValue(H)]);
  await q.waitForTimeout(2200); t('쉬면 다 친 값으로 한 번 저장', saves.join() === '18:30' && await q.inputValue(H) === '18:30', [saves, await q.inputValue(H)]);
  saves.length = 0; await type(['P', '0', '7', '1', '5', 'Enter']); await q.waitForTimeout(700); t('Enter 로 바로 저장', saves.join() === '19:15', saves);
  saves.length = 0; await type(['P', '0', '6', '0', '5']); await q.evaluate((h) => document.querySelector(h).blur(), H); await q.waitForTimeout(700); t('칸을 나가면 바로 저장', saves.join() === '18:05', saves);
  saves.length = 0; await q.waitForTimeout(500); await q.fill(H, '18:40'); await q.waitForTimeout(700); t('고르기(글쇠 아님)는 예전처럼 바로', saves.join() === '18:40', saves);
  // 이슈 등록
  await go('issue'); await q.waitForTimeout(900); await q.evaluate(() => [...document.querySelectorAll('#view-issue button')].find((x) => /이슈 등록/.test(x.textContent)).click()); await q.waitForSelector('#isMDate', { state: 'visible' }); await q.waitForTimeout(500);
  const D = '#isMDate', E = '#isMEnd', v = (s) => q.inputValue(s), d0 = await v(D), back = (n) => new Date(Date.parse(d0 + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  await q.waitForTimeout(400); await q.fill(D, back(9)); await q.waitForTimeout(200); t('지난 날짜를 고르면 하루짜리 그대로', await v(E) === back(9), [await v(D), await v(E)]);
  await q.fill(E, back(7)); await q.waitForTimeout(200); await q.fill(D, back(8)); await q.waitForTimeout(200); t('여러 날로 정한 뒤에는 종료일 그대로', await v(E) === back(7), await v(E));
  await q.fill(D, back(5)); await q.waitForTimeout(200); t('시작이 종료보다 뒤면 종료도 (예전 그대로)', await v(E) === back(5), await v(E));
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
