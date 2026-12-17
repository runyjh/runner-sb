// (S760-22) 러너 앱 1.4+ 스스로 업데이트 (화면 쪽): 새 버전이면 앱에 update 를 맡김 · 설치 허용이 꺼져 있으면(perm) 창 → 받기 → 설정 · 예전 앱(1.3)은 크롬 열기 그대로
// (바탕 = S760-9 시험) 러너 앱(설치파일) 새 버전: download/app.json 이 지금 앱보다 높으면 「받기」 창 · 브라우저 · 같은 버전 · 잘못된 주소는 창 없음 · must 면 막는 창
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본(SB_OUT, 기본 /tmp/outb)을 _uisrv.js(ts1 seed)로 띄움 — 이 시험이 그 폴더의 download/app.json 을 썼다 지움
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const OUT = process.env.SB_OUT || '/tmp/outb', JF = path.join(OUT, 'download', 'app.json'), AF = path.join(OUT, 'download', 'runner-1.2.apk');
const UA0 = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
const put = (j) => { fs.mkdirSync(path.dirname(JF), { recursive: true }); if (j == null) { try { fs.unlinkSync(JF); } catch (e) { /* 없음 */ } } else fs.writeFileSync(JF, typeof j === 'string' ? j : JSON.stringify(j)); };
async function run(b, S, ver, app, upQ) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: app ? UA0 + ' RunnerApp/' + ver : UA0.replace('; wv', '').replace(' Version/4.0', '') });
  if (upQ) await ctx.addInitScript((q) => { window.__upQ = q; }, upQ);
  if (app) await ctx.addInitScript((v) => { const st = { ver: v, ready: true, tok: 'natTok9_' + 'e'.repeat(40), on: true, off: '', bat: true, model: 'SM-S948N', snd: 1, snds: 6 }; const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); if (m.c === 'update') { (window.__up = window.__up || []).push(m.a); } const r = m.c === 'state' ? st : m.c === 'takeOpen' ? '' : m.c === 'update' ? (window.__upR || (window.__upQ || ['start']).shift() || 'start') : true; setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } }; window.RunnerApp = R; window.__natSend = (ev) => R.onmessage && R.onmessage({ data: JSON.stringify({ ev: ev, d: null }) }); }, ver);
  const q = await ctx.newPage(); const errs = [], dl = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss()); q.on('request', (r) => { if (/\.apk($|#)/.test(r.url())) dl.push(r.url()); }); // 설치파일 주소를 열었는지 (내려받기 알림은 흉내 브라우저에서 들쭉날쭉)
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html', { waitUntil: 'domcontentloaded' }); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  for (let i = 0; i < 24 && !(await q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden'))); i++) await q.waitForTimeout(250);
  await q.waitForTimeout(800);
  const st = () => q.evaluate(() => { const h = (i) => document.getElementById(i).classList.contains('hidden'), p = document.getElementById('pushPop'); return { on: !p.classList.contains('hidden'), gate: p.classList.contains('gate'), t: document.getElementById('pushPopT').textContent, go: document.getElementById('pushPopGo').textContent, later: !h('pushPopLater') }; });
  return { ctx, q, errs, dl, st };
}
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.u = { id: D[0].id, loginId: D[0].loginId };
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const had = fs.existsSync(JF) ? fs.readFileSync(JF, 'utf8') : null, hadA = fs.existsSync(AF);
  const b = await chromium.launch();
  try {
    put({ ver: '9.9', url: 'download/runner-1.2.apk' }); if (!hadA) fs.writeFileSync(AF, 'apk');
    // ① 1.4 + 설치 허용 켜짐: 묻지 않고 앱에 맡김 · 창 없음
    const A = await run(b, S, '1.4', true, ['start']); let s = await A.st();
    let up = await A.q.evaluate(() => window.__up || []);
    ok(up.length === 1 && up[0].u === 'download/runner-1.2.apk' && up[0].ask === false && !s.on && !A.dl.length, '1 1.4: 막 열었으면 묻지 않고 앱에 맡김 · 창 없음 ' + JSON.stringify(up) + ' ' + JSON.stringify(s));
    // (S760-23) 앱이 실패 · 취소를 알려 오면 받기 창이 다시 뜨고, 이번에는 크롬으로
    await A.q.evaluate(() => window.RunnerApp.onmessage({ data: JSON.stringify({ ev: 'updFail', d: null }) })); await A.q.waitForTimeout(600); s = await A.st();
    await A.q.click('#pushPopGo'); await A.q.waitForTimeout(600); up = await A.q.evaluate(() => window.__up || []);
    ok(s.on && up.length === 1 && A.dl.length === 1 && /^intent:/.test(A.dl[0]), '1b 실패 알림 → 받기 창 다시 → 크롬 열기 ' + JSON.stringify(s) + ' ' + JSON.stringify(A.dl));
    await A.ctx.close();
    // ② 1.4 + 설치 허용 꺼짐: 창 → 받기(ask) → perm 이면 창 그대로 → 다시 누르면 시작 · 창 닫힘
    const B = await run(b, S, '1.4', true, ['perm', 'perm', 'start']); s = await B.st();
    ok(s.on && /9\.9/.test(s.t) && s.go === '받기', '2 설치 허용이 꺼져 있으면 새 버전 창 ' + JSON.stringify(s));
    await B.q.click('#pushPopGo'); await B.q.waitForTimeout(500); s = await B.st(); up = await B.q.evaluate(() => window.__up || []);
    ok(up.length === 2 && up[1].ask === true && s.on && !B.dl.length, '3 받기 → 앱이 설정 화면을 엶(ask) · 창은 그대로 ' + JSON.stringify(up));
    await B.q.click('#pushPopGo'); await B.q.waitForTimeout(500); s = await B.st(); up = await B.q.evaluate(() => window.__up || []);
    ok(up.length === 3 && !s.on && !B.dl.length, '4 허용 뒤 다시 누르면 시작 · 창 닫힘 ' + JSON.stringify(s));
    ok(!B.errs.length, '5 화면 오류 없음 ' + B.errs.slice(0, 2).join(' | '));
    await B.ctx.close();
    // ③ 1.4 인데 앱이 못 한다고 답함(bad) → 크롬 열기로
    const C = await run(b, S, '1.4', true, ['bad', 'bad']); s = await C.st();
    await C.q.click('#pushPopGo'); await C.q.waitForTimeout(600);
    ok(s.on && C.dl.length === 1 && /^intent:/.test(C.dl[0]), '6 앱이 못 하면 크롬 열기로 ' + JSON.stringify(C.dl));
    await C.ctx.close();
    // ④ 1.3: update 를 부르지 않음 · 크롬 열기
    const D = await run(b, S, '1.3', true); s = await D.st(); await D.q.click('#pushPopGo'); await D.q.waitForTimeout(600);
    up = await D.q.evaluate(() => window.__up || []);
    ok(s.on && !up.length && D.dl.length === 1 && /^intent:/.test(D.dl[0]), '7 1.3 은 예전대로 (크롬 열기) ' + JSON.stringify(D.dl));
    await D.ctx.close();
  } finally { put(had); if (!hadA) { try { fs.unlinkSync(AF); } catch (e) { /* 없음 */ } } await b.close(); }
})();
