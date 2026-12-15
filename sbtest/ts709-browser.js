// (S709) 기사앱 홈 바로 반영: 앱을 켜 둔 채 사무실이 서류를 요청하거나 스케줄을 바꾸면 새로 열지 않아도 홈 배너 · 스케줄 확인 상자가 나타남
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.pdd = Utilities.formatDate(addDays_(new Date(), 1), CFG.TZ, 'yyyy-MM-dd');
  out.u = { id: D[0].id, loginId: D[0].loginId };
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const shots = process.env.SHOTS || '', b = await chromium.launch();
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = [], calls = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  q.on('request', (r) => { if (r.method() === 'POST') { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn) calls.push(j.fn); } catch (e) { /* 무시 */ } } });
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,#bibM,.pmbanner,#pmBanner{display:none!important}' });
  for (let i = 0; i < 60 && !(calls.includes('api_docMine') && calls.includes('api_pmAlerts')); i++) await q.waitForTimeout(250); // 첫 알림 확인 · 홈 불러오기(서류 배너 포함) 끝
  await q.waitForTimeout(1500);
  const vis = (sel) => q.evaluate((s) => { const x = document.querySelector(s); return !!x && !x.classList.contains('hidden') && x.offsetHeight > 0; }, sel);
  ok(!(await vis('#docBan')), '1 처음엔 서류 요청 배너 없음');
  // 앱을 켜 둔 채 사무실이 서류 요청 (휴대폰 알림 · 알림함) → 앱이 알림을 확인하면 홈 배너가 바로
  const R = await evq(`var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
var r; try { r = adm_docReq('x', { driverIds: ['${S.u.id}'], typeId: 'acc', reason: '사고 확인', date: '${S.pdd}', due: 'auto' }); } finally { requireAdmin_ = oa; } JSON.stringify(r);`);
  ok(R && R.ok, '2 사무실 서류 요청 저장 ' + JSON.stringify(R).slice(0, 80));
  calls.length = 0;
  await q.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // 푸시를 받거나 1~2분 확인이 도는 것과 같음 (pollAlerts)
  let t = 0, flashed = false; while (t < 8000 && !(await vis('#docBan'))) { await q.waitForTimeout(200); t += 200; }
  for (let i = 0; i < 10 && !flashed; i++) { flashed = await q.evaluate(() => document.getElementById('docBan').classList.contains('lv-new')); if (!flashed) await q.waitForTimeout(150); }
  const bn = await q.evaluate(() => document.getElementById('docBan').innerText.replace(/\s+/g, ' '));
  ok(await vis('#docBan') && /서류를 요청했어요/.test(bn), '3 새로 열지 않아도 홈 배너가 나타남 (' + t + 'ms) ' + bn);
  ok(flashed, '4 바뀐 배너 깜빡임 표시');
  ok(await q.evaluate(() => document.getElementById('v-home').classList.contains('on')), '5 화면은 그대로 홈');
  ok(calls.filter((f) => f === 'api_docMine').length === 1, '6 서류 다시 받기는 한 번 ' + JSON.stringify(calls));
  if (shots) await q.screenshot({ path: shots + '/S709_서류배너.png' });
  // 스케줄 변경 (내일 · 노선 → 휴무) → 「내 스케줄이 바뀌었습니다」 상자
  const C = await evq(`JSON.stringify(seenSchChanges_({ name: '대표' }, [{ row: '${S.u.id}', date: '${S.pdd}', old: '출근', value: '휴무' }]))`);
  ok(C === 1, '7 스케줄 변경 기록 ' + C);
  calls.length = 0;
  await q.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  t = 0; while (t < 8000 && !(await vis('#chgBox'))) { await q.waitForTimeout(200); t += 200; }
  const cb = await q.evaluate(() => document.getElementById('chgBox').innerText.replace(/\s+/g, ' '));
  ok(await vis('#chgBox') && /바뀌었습니다/.test(cb) && /휴무/.test(cb), '8 새로 열지 않아도 스케줄 확인 상자 (' + t + 'ms) ' + cb.slice(0, 80));
  await q.waitForTimeout(2500);
  ok(calls.includes('api_mySchedule'), '9 내일 카드도 다시 받음 ' + JSON.stringify(calls));
  if (shots) await q.screenshot({ path: shots + '/S709_스케줄상자.png' });
  // 같은 알림을 다시 확인해도 또 부르지 않음
  calls.length = 0;
  await q.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await q.waitForTimeout(3000);
  ok(!calls.includes('api_docMine') && !calls.includes('api_mySchedule'), '10 새 알림 없으면 다시 안 부름 ' + JSON.stringify(calls));
  // 서류 올리기 화면에 있을 때 새 요청이 와도 화면 · 입력 그대로
  await q.click('#docBan'); await q.waitForTimeout(1500);
  const onUp = await q.evaluate(() => document.getElementById('v-docup').classList.contains('on'));
  await evq(`var oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
var r; try { r = adm_docReq('x', { driverIds: ['${S.u.id}'], typeId: 'med', reason: '결근', date: '${S.pdd}', due: 'auto' }); } finally { requireAdmin_ = oa; } JSON.stringify(r);`);
  const h0 = await q.evaluate(() => document.getElementById('duBody').innerHTML.length);
  await q.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await q.waitForTimeout(3500);
  const st = await q.evaluate(() => ({ up: document.getElementById('v-docup').classList.contains('on'), h: document.getElementById('duBody').innerHTML.length }));
  ok(onUp && st.up && st.h === h0, '11 올리기 화면은 그대로 ' + JSON.stringify(st));
  ok(!e2.length, '12 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})().catch((e) => { console.log('FAIL', e.message); process.exitCode = 1; });
