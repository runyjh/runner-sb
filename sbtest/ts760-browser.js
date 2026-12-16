// (S760) 러너 앱(안드로이드 APK · 화면은 기사앱 그대로) 안에서 열렸을 때: 앱 알림 토큰을 서버에 등록 · 웹 알림/서비스 워커/크롬으로 열기 안 함
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 RunnerApp/0.1';
const TOK = 'natTok_' + 'a'.repeat(40);
async function run(b, S, opt) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA });
  await ctx.addInitScript((o) => {
    window.__nat = [];
    const rec = (n) => (...a) => { window.__nat.push([n].concat(a)); return true; };
    window.RunnerApp = { version: () => '0.1', pushReady: () => true, pushToken: () => o.tok, notifyOn: () => o.on, askNotify: rec('askNotify'), openNotifySettings: rec('openNotifySettings'),
      batteryOk: () => o.bat, askBattery: rec('askBattery'), clearNotifs: rec('clearNotifs'), saveFile: rec('saveFile') };
  }, opt);
  const q = await ctx.newPage();
  const errs = [], calls = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  q.on('request', (r) => { if (r.method() === 'POST') { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn) calls.push(j); } catch (e) { /* 무시 */ } } });
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  for (let i = 0; i < 60 && !calls.some((c) => c.fn === 'api_pmPushSave') && !(await q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden'))); i++) await q.waitForTimeout(250);
  await q.waitForTimeout(1500);
  return { ctx, q, errs, calls };
}
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.u = { id: D[0].id, loginId: D[0].loginId };
  PropertiesService.getScriptProperties().setProperty('FCM_WEB', JSON.stringify({ apiKey: 'k', projectId: 'p', appId: '1:2:web:3', messagingSenderId: '2' }));
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  // ① 알림 켜져 있음 · 절전 앱
  const A = await run(b, S, { tok: TOK, on: true, bat: false });
  const save = A.calls.filter((c) => c.fn === 'api_pmPushSave');
  ok(!A.errs.length, '1 화면 오류 없음 ' + A.errs.slice(0, 2).join(' | '));
  ok(save.length === 1 && save[0].args[1] === TOK && save[0].args[2] === '안드로이드 러너앱', '2 앱 알림 토큰을 「안드로이드 러너앱」으로 등록 ' + JSON.stringify(save.map((c) => c.args.slice(1, 3))));
  ok(/\/runner-sb\/index\.html/.test(A.q.url()), '3 크롬으로 넘기지 않음 (앱 안 화면 표시가 있어도) ' + A.q.url());
  ok((await A.q.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) === 0, '4 서비스 워커(웹 알림) 등록 안 함');
  ok(await A.q.evaluate(() => document.getElementById('instBtn').classList.contains('hidden')), '5 「홈 화면에 설치」 단추 안 보임');
  const pt = await A.q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden') && document.getElementById('pushPopGo').textContent);
  ok(pt === '절전에서 빼기', '6 절전 앱이면 한 번 안내 ' + pt);
  await A.q.click('#pushPopGo'); await A.q.waitForTimeout(300);
  ok((await A.q.evaluate(() => window.__nat.map((x) => x[0]))).includes('askBattery'), '7 누르면 앱의 절전 빼기 창');
  await A.q.evaluate(() => window.runnerNativePush({ kind: 'test', title: '🔔 러너 알림 시험', body: '잘 옵니다' })); await A.q.waitForTimeout(400);
  ok(/러너 알림 시험/.test(await A.q.evaluate(() => document.body.innerText)), '8 앱이 받은 시험 알림이 화면에도 바로');
  const sv = await A.q.evaluate(() => new Promise((res) => { try { const bl = new Blob(['hi'], { type: 'image/png' }); const fr = new FileReader(); fr.onload = () => res(String(fr.result).slice(0, 22)); fr.readAsDataURL(bl); } catch (e) { res('x'); } }));
  ok(sv.indexOf('data:image/png;base64') === 0, '9 (확인용) 파일 → data 주소 변환');
  // 두 번째 열기: 3일 안 같은 토큰이면 다시 보내지 않음 · 절전 안내도 다시 안 함
  await A.q.reload(); await A.q.waitForTimeout(6000);
  ok(A.calls.filter((c) => c.fn === 'api_pmPushSave').length === 1, '10 다시 열면 같은 토큰은 다시 안 보냄');
  await A.ctx.close();
  // ② 앱 알림이 꺼져 있음 → 켜는 창 → [알림 켜기] = 앱 허용 창
  const B2 = await run(b, S, { tok: TOK, on: false, bat: true });
  const gt = await B2.q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden') && document.getElementById('pushPopT').textContent);
  ok(gt === '러너 앱 알림을 켜 주세요', '11 앱 알림이 꺼져 있으면 켜는 창 ' + gt);
  ok(!B2.calls.some((c) => c.fn === 'api_pmPushSave'), '12 꺼져 있는 동안은 등록 안 함');
  await B2.q.click('#pushPopGo'); await B2.q.waitForTimeout(500);
  await B2.q.click('#pushPopGo').catch(() => {}); await B2.q.waitForTimeout(500);
  const nat2 = await B2.q.evaluate(() => window.__nat.map((x) => x[0]).filter((n) => n !== 'clearNotifs'));
  ok(nat2[0] === 'askNotify' && nat2.includes('openNotifySettings'), '13 처음엔 허용 창 · 그다음엔 앱 알림 설정 ' + JSON.stringify(nat2));
  await b.close();
})();
