// (S841) 기사앱 스케줄 공개 기간: 공개 전 달로 넘기면 🔒 카드 (내 달력 · 캠프 전체) · 관리자 설정 › 기사앱 칸
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 · SHOTS=<폴더> 면 사진
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인' && !o.title; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.u = { id: D[0].id, loginId: D[0].loginId };
  out.today = todayText_();
  out.last = schOpenLast_(false, out.today);
  // 공개 전 달에도 칸을 적어 둠 (사무실이 미리 짠 스케줄)
  var p = out.last.split('-'), nx = new Date(+p[0], +p[1] - 1, +p[2] + 3);
  out.far = Utilities.formatDate(nx, CFG.TZ, 'yyyy-MM-dd');
  var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
  try { out.sv = adm_schSave('x', [{ row: D[0].id, date: out.far, value: '휴무', old: '' }]); } finally { requireAdmin_ = oa; }
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  ok(!!S.last && S.far > S.last, '0 공개 마지막 날 ' + S.last + ' · 그 뒤 칸 ' + S.far + ' 적음');
  const shots = process.env.SHOTS || '', b = await chromium.launch();
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = [], calls = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  q.on('response', async (r) => { try { const rq = JSON.parse(r.request().postData() || '{}'); if (rq.fn === 'api_mySchedule' || rq.fn === 'api_campSchedule') calls.push(await r.text()); } catch (e) { /* 무시 */ } });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,#bibM,.pmbanner,#pmBanner{display:none!important}' });
  await q.waitForTimeout(2500);
  await q.click('#mSched');
  await q.waitForSelector('#scMode', { state: 'visible', timeout: 20000 });
  await q.click('#scMode button[data-m="month"]');
  await q.waitForSelector('.mcal .mnav', { timeout: 20000 });
  // 공개 전 달까지 ▶
  const want = S.far.slice(0, 7);
  for (let i = 0; i < 4; i++) {
    const cur = await q.evaluate(() => (document.querySelector('.mcal .mnav b') || {}).innerText || '');
    const m = cur.match(/(\d{4})년 (\d+)월/); if (m && m[1] + '-' + String(m[2]).padStart(2, '0') === want) break;
    await q.click('.mcal [data-mv="1"]'); await q.waitForTimeout(400); await q.waitForSelector('.mcal .mnav', { timeout: 20000 }); await q.waitForTimeout(800);
  }
  const t1 = await q.evaluate(() => (document.getElementById('scBody') || {}).innerText.replace(/\s+/g, ' '));
  ok(/🔒/.test(t1) && /미정/.test(t1), '1 공개 전 달 → 🔒 미정 카드 (' + t1.slice(0, 90) + ')');
  ok(await q.evaluate(() => !document.querySelector('#scBody .mgrid')), '2 달력 칸은 안 그림');
  ok(!calls.some((x) => x.includes('"' + S.far + '":"휴무"')), '3 서버 응답에 미리 짠 칸 없음');
  if (shots) await q.screenshot({ path: shots + '/S841_1_내달력_잠김.png' });
  // ◀ 하면 다시 보이는 달
  await q.click('.mcal [data-mv="-1"]'); await q.waitForTimeout(1500);
  ok(await q.evaluate(() => !!document.querySelector('#scBody .mgrid')), '4 앞 달은 달력 그대로');
  if (shots) await q.screenshot({ path: shots + '/S841_2_내달력_공개된달.png' });
  // 캠프 전체
  await q.click('#scMode button[data-m="camp"]'); await q.waitForTimeout(2000);
  for (let i = 0; i < 4; i++) {
    const cur = await q.evaluate(() => (document.querySelector('.mcal .mnav b') || {}).innerText || '');
    const m = cur.match(/(\d{4})년 (\d+)월/); if (m && m[1] + '-' + String(m[2]).padStart(2, '0') === want) break;
    const nb = await q.$('.mcal [data-cmv="1"]'); if (!nb) break; await nb.click(); await q.waitForTimeout(1800);
  }
  const t2 = await q.evaluate(() => (document.getElementById('scBody') || {}).innerText.replace(/\s+/g, ' '));
  ok(/🔒/.test(t2) && /미정/.test(t2), '5 캠프 전체도 🔒 카드 (' + t2.slice(0, 90) + ')');
  if (shots) await q.screenshot({ path: shots + '/S841_3_캠프전체_잠김.png' });
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e && e.stack || e); process.exitCode = 1; });
