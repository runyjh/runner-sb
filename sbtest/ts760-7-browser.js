// (S760-7) 러너 앱(설치파일)으로 연 기사는 앱확인 › 기사별 보기의 「기기」에 「러너앱 <버전> …」 으로 남음 · 찾기 칸에서 기기 글자로도 찾음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright'); const fs = require('fs');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
async function run(b, S, app) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: app ? UA + ' RunnerApp/1.1' : UA.replace('; wv', '').replace(' Version/4.0', '') });
  if (app) await ctx.addInitScript(() => { const st = { ver: '1.1', ready: true, tok: 'natTok_' + 'a'.repeat(40), on: true, off: '', bat: true, model: 'SM-S948N', snd: 1, snds: 6 }; const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); const r = m.c === 'state' ? st : m.c === 'takeOpen' ? '' : true; setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } }; window.RunnerApp = R; });
  const q = await ctx.newPage(); const calls = []; q.on('dialog', (d) => d.dismiss());
  q.on('request', (r) => { if (r.method() === 'POST') { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn) calls.push(j); } catch (e) { /* 무시 */ } } });
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html', { waitUntil: 'domcontentloaded' }); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  for (let i = 0; i < 40 && !calls.some((c) => c.fn === 'api_appState'); i++) await q.waitForTimeout(250);
  await ctx.close(); return calls.filter((c) => c.fn === 'api_appState');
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
  const A = await run(b, S, true);
  ok(A.length >= 1 && A[0].args[1] === 'app' && A[0].args[2] === "러너앱 1.1", '1 러너 앱은 「러너앱 1.1 …」 으로 알림 ' + JSON.stringify(A.map((c) => c.args.slice(1, 3))));
  const m = await evq(`JSON.stringify(appStateMap_()['${S.u.id}'] || {})`);
  ok(m.s === 'app' && /^러너앱 1\.1/.test(m.dev || ''), '2 서버 기록의 기기 = ' + (m.dev || ''));
  const W = await run(b, S, false);
  ok(W.length >= 1 && W[0].args[1] === 'web' && !/러너앱/.test(W[0].args[2]), '3 브라우저는 그대로 ' + JSON.stringify(W.map((c) => c.args.slice(1, 3))));
  const adm = fs.readFileSync((process.env.SB_OUT || '/tmp/outb') + '/admin/index.html', 'utf8');
  ok(adm.includes("(t.app && /^러너앱/.test(t.app.dev || '') ? ' 러너앱' : '')") && !adm.includes("(x.worker || '') + ' ' + (t.dev || '')"), '4 관리자 앱확인 찾기 글자에 러너 앱 기사만 「러너앱」 (기기 글자 전체는 넣지 않음 · 코드 확인)');
  await b.close();
})();
