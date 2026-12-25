// [S989-60] 전체 단가표를 연 뒤에 물량 자료가 와도(또는 실패해도) 아래 설명이 「불러오는 중…」에 멈춰 있지 않음
// 준비: ts989-18-browser.js 와 같음 · node sbtest/ts989-60-browser.js
const { chromium } = require('playwright');
let ok = 0, bad = 0; const t = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'OK   ' : 'FAIL ') + n + (v ? '' : ' ← ' + JSON.stringify(x))); };
(async () => {
  const b = await chromium.launch();
  for (const fail of [0, 1]) {
    const q = await (await b.newContext({ viewport: { width: 1280, height: 820 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' })).newPage(); let go; const gate = new Promise((k) => { go = k; });
    await q.route(/functions\/v1\/api/, async (r) => {
      const d = r.request().postData() || ''; if (!/adm_routeVolumes/.test(d)) return r.continue().catch(() => {});
      await gate; if (!fail) return r.continue().catch(() => {});
      const j = JSON.parse(d), no = { ok: false, msg: '시험 거절' };
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ out: j.fn === 'adm_batch' ? { ok: true, res: j.args[1].map(() => no) } : no }) }).catch(() => {});
    });
    await q.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/runner-sb/admin/');
    await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
    await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn');
    await q.waitForFunction(() => !document.querySelector('#lgBtn') || document.querySelector('#lgBtn').offsetParent === null, null, { timeout: 30000 }); await q.waitForTimeout(1500);
    await q.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await q.waitForTimeout(1500);
    await q.evaluate(() => document.querySelector('#xpOpen').click()); await q.waitForSelector('#xpRows', { state: 'attached' });
    const txt = () => q.evaluate(() => document.querySelector('#allPrices .vol-note').textContent);
    const t0 = await txt(); go(); await q.waitForTimeout(2500); const t1 = await txt();
    t((fail ? '실패하면 못 불러왔다고 바뀜' : '자료가 오면 설명이 바뀜'), /불러오는 중/.test(t0) && (fail ? /불러오지 못했/ : /^(?!.*불러오)/).test(t1), [t0, t1]);
    await q.context().close();
  }
  console.log(ok + ' OK / ' + bad + ' FAIL'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
