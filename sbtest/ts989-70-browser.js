// (S989-70) 가입 · 비밀번호 찾기 칸: 이미 친 번호의 가운데를 고칠 때 커서가 끝으로 밀려 다른 숫자가 되지 않는지 · 준비: _uisrv.js · PORT=8765
const { chromium } = require('playwright'), PORT = process.env.PORT || 8765; let ok = 0, bad = 0;
// [칸, 치는 숫자, 커서 앞 숫자 수, 지우고 치는 숫자]
const C = [
  ['#suPhone', '01012345678', 5, '9'], ['#suPhone', '01012345678', 11, '9'], ['#suPhone', '01012345678', 3, '1'],
  ['#suRrn', '9001011234567', 4, '2'], ['#suBiz', '1234567890', 6, '0'], ['#suLicNo', '110123456789', 6, '0'], ['#suAcc', '12345678', 3, '0'],
  ['#rsPhone', '01012345678', 5, '9'], ['#rsBirth', '900101', 4, '2'], ['#rsAcc', '12345678', 3, '0']
];
(async () => {
  const b = await chromium.launch(), q = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR' })).newPage();
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  for (const [sel, dig, at, key] of C) {
    await q.evaluate((s) => { const e = document.querySelector(s); let p = e; while (p) { p.classList.remove('hidden'); if (getComputedStyle(p).display === 'none') p.style.setProperty('display', 'block', 'important'); p = p.parentElement; } e.value = ''; e.focus(); }, sel);
    for (const c of dig) await q.keyboard.press(c);
    await q.evaluate((k) => { const e = document.activeElement, v = e.value; let p = 0; while (k && p < v.length) { if (/\d/.test(v[p])) k--; p++; } e.setSelectionRange(p, p); }, at);
    await q.keyboard.press('Backspace'); await q.keyboard.press(key);
    const want = dig.slice(0, at - 1) + key + dig.slice(at), got = String(await q.evaluate(() => document.activeElement.value)).replace(/\D/g, '');
    if (got === want) ok++; else { bad++; console.log('FAIL', sel, want, '←', got); }
  }
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})();
