// (S760) 러너 앱(안드로이드 APK · 화면은 기사앱 그대로) 안에서 열렸을 때: 앱 알림 토큰을 서버에 등록 · 웹 알림/서비스 워커/크롬으로 열기 안 함
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 RunnerApp/0.1';
const TOK = 'natTok_' + 'a'.repeat(40), TOK2 = 'natTok2_' + 'c'.repeat(40);
async function run(b, S, opt) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA });
  await ctx.addInitScript((o) => {
    // (S760-2) 앱의 메시지 통로 흉내: postMessage(JSON) → onmessage({ data }) · __natSend(ev, d) = 앱이 보내는 소식
    window.__nat = []; window.__natState = { ver: '0.1', ready: true, tok: o.tok, on: o.on, off: o.on ? '' : 'app', bat: o.bat, model: 'SM-S948N' }; window.__natJob = o.job || '';
    const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push([m.c, m.a]); let r = true; if (m.c === 'state') r = window.__natState; else if (m.c === 'takeOpen') { r = window.__natJob; window.__natJob = ''; } else if (m.c === 'save') r = 'ok'; setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } };
    window.RunnerApp = R;
    window.__natSend = (ev, d) => R.onmessage && R.onmessage({ data: JSON.stringify({ ev: ev, d: d || null }) });
  }, opt);
  const q = await ctx.newPage();
  const errs = [], calls = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  q.on('response', async (r) => { try { const j = JSON.parse(r.request().postData() || '{}'); if (j.fn === 'api_pmPushSave' && process.env.DBG) console.log('  save →', r.status(), (await r.text()).slice(0, 200)); } catch (e) { /* 무시 */ } });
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
  const names = (q) => q.evaluate(() => window.__nat.map((x) => x[0]));
  const pop = (q) => q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden') && document.getElementById('pushPopT').textContent);
  // 같은 기종 크롬 등록 하나를 미리 (앱 등록 뒤 「크롬 알림 끄기」를 물어보게)
  await evq(`appendObj_(SH.PPUSH, { token: 'webTok_${'b'.repeat(40)}', createdAt: nowText_(), lastOk: '', driverId: '${S.u.id}', name: 'x', device: '안드로이드 크롬', devId: 'devWEBaaaaaa', model: 'SM-S948N' }); 1`);
  // ① 알림 켜져 있음 · 절전 앱
  const A = await run(b, S, { tok: TOK, on: true, bat: false });
  const save = A.calls.filter((c) => c.fn === 'api_pmPushSave');
  ok(!A.errs.length, '1 화면 오류 없음 ' + A.errs.slice(0, 2).join(' | '));
  ok(save.length === 1 && save[0].args[1] === TOK && save[0].args[2] === '안드로이드 러너앱' && save[0].args[4] === 'SM-S948N', '2 앱 알림 토큰을 「안드로이드 러너앱」 · 앱이 알려 준 기종으로 등록 ' + JSON.stringify(save.map((c) => c.args.slice(1))));
  ok(/\/runner-sb\/index\.html/.test(A.q.url()), '3 크롬으로 넘기지 않음 (앱 안 화면 표시가 있어도) ' + A.q.url());
  ok((await A.q.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) === 0, '4 서비스 워커(웹 알림) 등록 안 함');
  ok(await A.q.evaluate(() => document.getElementById('instBtn').classList.contains('hidden')), '5 「홈 화면에 설치」 단추 안 보임');
  const reg = (await A.q.evaluate(() => window.__nat.filter((x) => x[0] === 'reg').map((x) => x[1])))[0];
  ok(reg && reg.tk && reg.dv && reg.md === 'SM-S948N', '6 등록 정보를 앱에 맡김 (꺼져 있을 때 새 토큰 등록용)');
  // (S760-8) 절전에서 안 뺐으면 뺄 때까지 막는 창이 먼저 · 「크롬 알림 끄기」 물음은 그 뒤로 밀림
  const gate = () => A.q.evaluate(() => { const h = (i) => document.getElementById(i).classList.contains('hidden'); return [document.getElementById('pushPop').classList.contains('gate'), h('pushPopLater'), h('pushPopNo')]; });
  ok((await pop(A.q)) === '절전에서 러너를 빼 주세요' && JSON.stringify(await gate()) === '[true,true,true]', '7 절전에서 안 뺐으면 막는 창 (나중에 · 확인 없음) ' + (await pop(A.q)) + ' ' + JSON.stringify(await gate()));
  await A.q.click('#pushPopGo'); await A.q.waitForTimeout(300);
  ok((await names(A.q)).includes('askBattery') && (await pop(A.q)) === '절전에서 러너를 빼 주세요', '10 누르면 앱의 절전 빼기 창 · 막는 창은 그대로');
  await A.q.evaluate(() => window.__natSend('resume')); await A.q.waitForTimeout(800);
  ok((await pop(A.q)) === '절전에서 러너를 빼 주세요' && JSON.stringify(await gate()) === '[true,true,true]', '10b 안 빼고 돌아오면 계속 막음');
  await A.q.evaluate(() => { window.__natState.bat = true; window.__natSend('resume'); }); await A.q.waitForTimeout(1000);
  ok((await pop(A.q)) === '크롬 알림 끄기' && !(await gate())[0], '7b 빼고 돌아오면 막는 창이 닫히고, 밀린 「크롬 알림 끄기」를 물어봄 ' + (await pop(A.q)));
  await A.q.click('#pushPopGo'); await A.q.waitForTimeout(1500);
  const left = await evq(`JSON.stringify(readAll_(SH.PPUSH).filter(function (o) { return o.driverId === '${S.u.id}'; }).map(function (o) { return o.device; }))`);
  ok(A.calls.some((c) => c.fn === 'api_pmPushPair' && c.args[1] === TOK) && JSON.stringify(left) === '["안드로이드 러너앱"]', '8 [끄기] → 그 크롬 등록만 지움 ' + JSON.stringify(left));
  await A.q.evaluate(() => window.__natSend('resume')); await A.q.waitForTimeout(800);
  ok((await pop(A.q)) === false && A.calls.filter((c) => c.fn === 'api_pmPushSave').length === 1, '9 돌아와도 같은 토큰은 다시 안 보냄 · 창 없음');
  await A.q.evaluate(() => window.__natSend('push', { kind: 'test', title: '🔔 러너 알림 시험', body: '잘 옵니다' })); await A.q.waitForTimeout(400);
  ok(/러너 알림 시험/.test(await A.q.evaluate(() => document.body.innerText)), '11 앱이 받은 시험 알림이 화면에도 바로');
  // 새 토큰 소식 → 다시 등록
  await A.q.evaluate((t) => { window.__natState.tok = t; window.__natSend('token'); }, TOK2); await A.q.waitForTimeout(1500);
  const sv2 = A.calls.filter((c) => c.fn === 'api_pmPushSave');
  ok(sv2.length === 2 && sv2[1].args[1] === TOK2, '12 앱이 새 토큰을 받으면 다시 등록 ' + sv2.length);
  // 앱 알림을 끔 → 돌아오면 켜는 창 + 앱 등록 지움 · 다시 켜고 돌아오면 창이 저절로 닫히고 다시 등록
  await A.q.evaluate(() => { window.__natState.on = false; window.__natSend('resume'); }); await A.q.waitForTimeout(1200);
  ok((await pop(A.q)) === '러너 앱 알림을 켜 주세요' && A.calls.some((c) => c.fn === 'api_pmPushDel' && c.args[1] === TOK2), '13 앱 알림을 끄면 켜는 창 · 서버의 앱 등록 지움');
  await A.q.click('#pushPopGo'); await A.q.waitForTimeout(300);
  ok((await names(A.q)).includes('askNotify'), '14 [알림 켜기] → 앱의 허용 창(또는 설정)');
  await A.q.evaluate(() => { window.__natState.on = true; window.__natSend('resume'); }); await A.q.waitForTimeout(1500);
  ok((await pop(A.q)) === false && A.calls.filter((c) => c.fn === 'api_pmPushSave').length === 3, '15 켜고 돌아오면 창이 저절로 닫히고 다시 등록 ' + (await pop(A.q)));
  // 다시 열기: 3일 안 같은 토큰이면 다시 보내지 않음 · 절전 안내도 다시 안 함
  await A.q.reload(); await A.q.waitForTimeout(6000); // (흉내 낸 앱은 다시 열면 처음 토큰으로 돌아감 → 한 번 등록)
  const n16 = A.calls.filter((c) => c.fn === 'api_pmPushSave').length;
  await A.q.reload(); await A.q.waitForTimeout(6000);
  ok(n16 >= 4 && n16 <= 5 /* 옛 토큰으로 보낸 알림 확인이 겹치면 한 번 더(ptGone) */ && A.calls.filter((c) => c.fn === 'api_pmPushSave').length === n16 && (await pop(A.q)) === '절전에서 러너를 빼 주세요', '16 다시 열면 같은 토큰은 다시 안 보냄 · 절전에서 안 뺀 폰(흉내 앱은 처음 상태로)은 열 때마다 막음 ' + n16 + ' ' + JSON.stringify(A.calls.filter((c) => c.fn === 'api_pmPushSave').map((c) => c.args[1].slice(0, 8))));
  // 로그아웃 → 앱에 맡긴 등록 정보 지움
  await A.q.evaluate(() => window.pmAlertStop && window.pmAlertStop('')); await A.q.waitForTimeout(300);
  const regs = await A.q.evaluate(() => window.__nat.filter((x) => x[0] === 'reg').map((x) => x[1]));
  ok(regs.length && regs[regs.length - 1] === null, '17 로그아웃하면 앱에 맡긴 등록 정보 지움');
  await A.ctx.close();
  // ② 앱 알림이 꺼진 채 처음 열기 · 다른 사이트 틀에는 통로가 없다는 것은 앱(안드로이드) 쪽에서 막음
  const B2 = await run(b, S, { tok: TOK, on: false, bat: true });
  ok((await pop(B2.q)) === '러너 앱 알림을 켜 주세요', '18 앱 알림이 꺼져 있으면 켜는 창');
  ok(!B2.calls.some((c) => c.fn === 'api_pmPushSave'), '19 꺼져 있는 동안은 등록 안 함');
  await B2.ctx.close();
  // ③ (S760-3) 러너 앱과 짝인 크롬 · 러너S: 등록을 받지 않는다는 답(app)이 오면 「러너 앱으로 열어 주세요」
  const cx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const cq = await cx.newPage();
  const txt = await cq.goto('http://127.0.0.1:8765/runner-sb/index.html').then(() => cq.content());
  ok(/러너 앱으로 열어 주세요/.test(txt) && txt.includes('intent://open#Intent;scheme=runnerapp;package=com.runyjh.runner;S.browser_fallback_url=') && txt.includes('r.app && !pushApp && !PG.st') && txt.includes('api_pmPushUnpair') && txt.includes('r.ptGone && !pushBusy && !pushApp'), '20 짝인 브라우저에는 러너 앱으로 넘기는 창 · 앱이 없으면 돌아와 짝 풀기 · 되풀이 등록 안 함 (코드 확인)');
  // (S760-5) 로그인한 브라우저에서 주소 뒤만 #noapp=1 로 바뀜 → 짝 풀기 요청
  const calls3 = []; cq.on('request', (r) => { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn) calls3.push(j.fn); } catch (e) { /* 무시 */ } }); cq.on('dialog', (d) => d.dismiss());
  await cq.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await cq.fill('#lgId', S.u.loginId); await cq.fill('#lgPw', 'Test12345'); await cq.click('#lgBtn');
  await cq.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await cq.waitForTimeout(1500);
  await cq.evaluate(() => { location.hash = '#noapp=1'; }); await cq.waitForTimeout(2500);
  ok(calls3.includes('api_pmPushUnpair') && !/noapp/.test(cq.url()), '21 #noapp=1 로 돌아오면(새로 열지 않아도) 짝 풀기 요청 ' + cq.url());
  await cx.close();
  await b.close();
})();
