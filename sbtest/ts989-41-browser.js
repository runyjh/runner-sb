// (S989-41) 업무스케줄 「완료」를 빠르게 세 번 누름: 첫 저장이 거절되거나 끊겨도 마지막에 누른 대로 화면 · 서버가 같은지
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움 · 사용: node sbtest/ts989-41-browser.js
const { chromium } = require('playwright'), PORT = process.env.PORT || 8765; let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
process.on('unhandledRejection', (e) => { console.log('FAIL', String(e).slice(0, 300)); process.exit(1); });
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1500, height: 900 }, timezoneId: 'Asia/Seoul' }); q.on('dialog', (d) => d.accept());
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/'); await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(3000);
  let plan = []; await q.route(/functions\/v1\/api/, async (r) => { if (!/adm_memoSave/.test(r.request().postData() || '') || !plan.length) return r.continue().catch(() => {}); const p = plan.shift(); await new Promise((x) => setTimeout(x, p[0])); if (p[1] === 'no') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ out: { ok: false, msg: '시험 거절' } }) }); if (p[1] === 'cut') return r.abort(); r.continue().catch(() => {}); });
  const open = async () => { await q.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await q.waitForTimeout(1200); }, T = '차례시험' + Date.now() % 1e5, box = q.locator('#memoList .memo', { hasText: T }).locator('[data-act="done"]');
  await open(); await q.fill('#memoText', T); await q.evaluate(() => document.querySelector('#memoText').closest('form').requestSubmit()); await box.waitFor({ timeout: 5000 });
  const run = async (name, p, n, want) => { plan = p; for (let i = 0; i < n; i++) { await box.click(); await q.waitForTimeout(60); } await q.waitForTimeout(1400); const scr = await box.isChecked(); await q.evaluate(() => localStorage.removeItem('runner.pq')); await q.reload(); await q.waitForTimeout(2500); await open(); const srv = await box.isChecked(); ok(name, scr === want && srv === want, { 화면: scr, 서버: srv }); };
  await run('세 번 누름 · 첫 저장 거절 → 완료', [[300, 'no'], [50], [50]], 3, true); await run('한 번 누름 → 완료 아님', [], 1, false);
  await run('세 번 누름 · 첫 저장 끊김 → 완료', [[300, 'cut'], [50], [50]], 3, true); await run('두 번 누름 · 앞이 느림 → 완료 그대로', [[500], [10]], 2, true); await run('한 번 누름 · 거절 → 그대로', [[50, 'no']], 1, true); await run('한 번 누름 · 끊김 → 그대로', [[50, 'cut']], 1, true);
  console.log(bad ? 'FAIL ' + bad : '모두 통과'); await b.close(); process.exit(bad ? 1 : 0);
})();
