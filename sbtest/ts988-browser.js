// S988 어드민 업로드 표: 새로 만드는 동안 · 실패한 뒤 [이 표 복사] · 엑셀이 옛 표를 내보내지 않음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄움
const { chromium } = require('playwright'); const PORT = process.env.PORT || '8765';
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1280, height: 820 } }), errs = []; let bad = 0, mode = 'ok', marks = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK   ' : 'FAIL ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
  q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss().catch(() => {}));
  await q.route(/functions\/v1\/api/, async (r) => {
    const fn = (JSON.parse(r.request().postData() || '{}').fn) || ''; if (/UploadMark|upMark/i.test(fn)) marks++;
    if (fn === 'adm_schUploadTable' && mode === 'hang') return; // 답이 안 옴
    if (fn === 'adm_schUploadTable' && mode === 'no') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"out":{"ok":false,"msg":"시험 거절"}}' });
    return r.continue();
  });
  await q.goto('http://127.0.0.1:' + PORT + '/runner-sb/admin/');
  await q.waitForSelector('#sbEm', { state: 'visible' }); await q.fill('#sbEm', 'me@x'); await q.fill('#sbPw', 'pw'); await q.click('#sbBox button.pri');
  await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', 'boss'); await q.fill('#lgPw', 'anything1'); await q.click('#lgBtn'); await q.waitForTimeout(4000);
  await q.evaluate(() => document.querySelector('[data-view="sched"]').click()); await q.waitForTimeout(3000);
  const press = (s) => q.evaluate((x) => document.querySelector(x).click(), s);
  const toast = () => q.evaluate(() => [...document.querySelectorAll('#toast,.toast')].map((e) => e.textContent).join(' '));
  await press('#sUpload'); await q.waitForTimeout(3000);
  const rows = await q.evaluate(() => document.querySelectorAll('#upModal table tbody tr').length); ok('처음 표가 만들어짐', rows > 0, rows);
  for (const m of ['hang', 'no']) {
    mode = m; await press('#upClose'); await press('#sUpload'); await q.waitForTimeout(500); marks = 0;
    for (const s of ['#upCopy', '#upXlsx', '#upXlsxAll']) { await q.evaluate((x) => { const e = document.querySelector(x); e.disabled = false; }, s); await press(s); await q.waitForTimeout(400); const t = await toast(); ok(m + ' ' + s + ' → 표 없음 안내', /표가 아직 없습니다/.test(t), t); await q.waitForTimeout(200); }
    ok(m + ' 「올림」 기록 없음', marks === 0, marks);
  }
  mode = 'ok'; await press('#sUpload'); await q.waitForTimeout(2500); ok('다시 만들면 표가 나옴', await q.evaluate(() => document.querySelectorAll('#upModal table tbody tr').length) > 0);
  ok('화면 오류 없음', !errs.length, errs); await b.close(); console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
