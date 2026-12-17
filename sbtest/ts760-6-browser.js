// (S760-6) 러너 앱 알림음 고르기: 내 계정 › 🎵 알림음 — 앱이 소리 개수(snds)를 알려 줄 때만 보임 · 누르면 앱에 들려 주기(sndPlay) + 바꾸기(snd)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 RunnerApp/1.0';
const UA_WEB = 'Mozilla/5.0 (Linux; Android 16; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
async function run(b, S, o) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: o.app ? UA : UA_WEB });
  if (o.app) await ctx.addInitScript((o) => {
    window.__nat = []; window.__natState = Object.assign({ ver: '1.0', ready: true, tok: 'natTok_' + 'a'.repeat(40), on: true, off: '', bat: true, model: 'SM-S948N' }, o.st || {}); window.__sndFail = false;
    const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push([m.c, m.a]); let r = true; if (m.c === 'state') r = window.__natState; else if (m.c === 'takeOpen') r = ''; else if (m.c === 'snd') { if (!window.__sndFail && m.a && m.a.k >= 1 && m.a.k <= window.__natState.snds) window.__natState.snd = m.a.k; r = window.__natState.snd; } setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } };
    window.RunnerApp = R;
  }, o);
  const q = await ctx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html', { waitUntil: 'domcontentloaded' }); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await q.waitForTimeout(2500);
  await q.evaluate(() => document.querySelectorAll('.ihelp:not(.hidden)').forEach((e) => e.classList.add('hidden')));
  return { ctx, q, errs };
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
  const hid = (q, s) => q.evaluate((s) => document.querySelector(s).classList.contains('hidden'), s);
  // ① 새 앱 (소리 6가지 · 지금 1번)
  const A = await run(b, S, { app: true, st: { snd: 1, snds: 6 } });
  ok(!A.errs.length, '1 화면 오류 없음 ' + A.errs.slice(0, 2).join(' | '));
  ok(!(await hid(A.q, '#mySndBtn')), '2 내 계정에 「알림음」 칸이 보임');
  ok((await A.q.evaluate(() => document.getElementById('mySndNow').textContent)) === '띠링 러너왔숑', '3 지금 소리 이름 표시');
  await A.q.evaluate(() => document.getElementById('mySndBtn').click()); await A.q.waitForTimeout(400);
  const L = await A.q.evaluate(() => Array.from(document.querySelectorAll('#sndList button')).map((x) => [x.textContent.replace('✓', ''), x.getAttribute('aria-checked')]));
  ok(!(await hid(A.q, '#sndPop')) && L.length === 6 && L[0][1] === 'true' && L.filter((x) => x[1] === 'true').length === 1, '4 창이 열리고 6가지 · 지금 것만 선택 표시 ' + JSON.stringify(L));
  await A.q.evaluate(() => { window.__nat.length = 0; document.querySelector('#sndList button[data-snd="4"]').click(); }); await A.q.waitForTimeout(400);
  const N = await A.q.evaluate(() => window.__nat);
  ok(JSON.stringify(N.slice(0, 2)) === JSON.stringify([['sndPlay', { k: 4 }], ['snd', { k: 4 }]]) && N.some((x) => x[0] === 'state'), '5 누르면 앱에 들려 주기 + 바꾸기 요청 ' + JSON.stringify(N));
  ok((await A.q.evaluate(() => document.querySelector('#sndList [aria-checked="true"]').dataset.snd)) === '4' && (await A.q.evaluate(() => document.getElementById('mySndNow').textContent)) === '남자 러너왔숑', '6 선택 표시와 이름이 바뀜');
  await A.q.evaluate(() => { window.__sndFail = true; document.querySelector('#sndList button[data-snd="2"]').click(); }); await A.q.waitForTimeout(400);
  ok((await A.q.evaluate(() => document.querySelector('#sndList [aria-checked="true"]').dataset.snd)) === '4', '7 앱이 못 바꾸면 선택 표시는 그대로');
  await A.q.evaluate(() => document.getElementById('sndClose').click());
  ok(await hid(A.q, '#sndPop'), '8 닫기');
  await A.ctx.close();
  // ② 예전 앱 (0.9 이하 — snds 없음) → 칸 안 보임
  const B = await run(b, S, { app: true, st: {} });
  ok(await hid(B.q, '#mySndBtn'), '9 예전 앱에서는 칸이 안 보임'); ok(!B.errs.length, '10 예전 앱 화면 오류 없음 ' + B.errs.slice(0, 2).join(' | '));
  await B.ctx.close();
  // ③ 브라우저 (크롬 · 러너S) → 칸 안 보임
  const C = await run(b, S, { app: false });
  ok(await hid(C.q, '#mySndBtn'), '11 브라우저에서는 칸이 안 보임'); ok(!C.errs.length, '12 브라우저 화면 오류 없음 ' + C.errs.slice(0, 2).join(' | '));
  // ④ (S760-26) 앱 1.5 — 소리 26가지 (여자 10 · 남자 10 더함) · 목록 안에서 넘김 · 20번 고르기
  const D = await run(b, S, { app: true, st: { snd: 1, snds: 26 } });
  await D.q.evaluate(() => document.getElementById('mySndBtn').click()); await D.q.waitForTimeout(400);
  const M = await D.q.evaluate(() => { const l = document.getElementById('sndList'); const bs = Array.from(l.querySelectorAll('button')); const r = l.getBoundingClientRect(); return { n: bs.length, t7: bs[6] && bs[6].textContent.replace('✓', ''), t26: bs[25] && bs[25].textContent.replace('✓', ''), sc: l.scrollHeight > l.clientHeight, fit: r.bottom <= innerHeight && r.top >= 0, h: bs.every((x) => x.getBoundingClientRect().height >= 44) }; });
  ok(M.n === 26 && M.t7 === '여자 러너!' && M.t26 === '남자 메시지 왔어요!', '13 26가지 이름 ' + JSON.stringify(M));
  ok(M.sc && M.fit && M.h, '14 목록이 화면 안에 있고 안에서 넘김 · 단추 높이 유지 ' + JSON.stringify(M));
  await D.q.evaluate(() => { window.__nat.length = 0; document.querySelector('#sndList button[data-snd="20"]').click(); }); await D.q.waitForTimeout(400);
  const N2 = await D.q.evaluate(() => ({ nat: window.__nat.filter((x) => x[0] === 'snd' || x[0] === 'sndPlay'), now: document.getElementById('mySndNow').textContent }));
  ok(N2.nat.some((x) => x[0] === "snd" && x[1].k === 20) && N2.now === '남자 알림 왔어요!', '15 20번 고르면 앱에 전하고 이름 바뀜 ' + JSON.stringify(N2));
  ok(!D.errs.length, '16 화면 오류 없음 ' + D.errs.slice(0, 2).join(' | '));
  await D.ctx.close();
  await b.close();
})();
