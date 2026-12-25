// [S989-62] 서버에 닿지 않을 때 「불러오는 중…」에 멈춰 있지 않음: 설정 › 품앗이 · 기사앱 배송 가이드
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-62-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch(), base = 'http://127.0.0.1:' + (process.env.PORT || 8765), pg = async (w) => { const q = await (await b.newContext({ viewport: { width: w, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); await q.route(/functions\/v1\/api/, (r) => /adm_pmCfg|api_gdList/.test(r.request().postData() || '') ? r.abort() : r.continue()); return q; };
  const q = await pg(1280); await q.goto(base + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
  await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
  await q.evaluate(() => document.querySelector('.nav a[data-view="uiset"]').click()); await q.waitForTimeout(800); await q.evaluate(() => [...document.querySelectorAll('#view-uiset button')].find((x) => /품앗이/.test(x.textContent)).click());
  await q.waitForTimeout(6000); const a = await q.evaluate(() => document.querySelector('#cfgPm').textContent); t('품앗이 설정', /불러오지 못했/.test(a), a.slice(0, 80));
  const w = await pg(360); await w.goto(base + '/runner-sb/');
  const tok = await (await fetch(base + '/__eval', { method: 'POST', body: "createSession_(readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]/.test(o.baseRoute)})[3].id,true).token" })).json(); await w.evaluate((x) => localStorage.setItem('runner.token', x), tok); await w.reload(); await w.waitForTimeout(4000);
  await w.evaluate(() => window.dgOpen('')); await w.waitForTimeout(6000); const c = await w.evaluate(() => document.querySelector('#dgCard').textContent); t('배송 가이드', /불러오지 못했/.test(c), c);
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
