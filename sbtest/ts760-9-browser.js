// (S760-9) 러너 앱(설치파일) 새 버전: download/app.json 이 지금 앱보다 높으면 「받기」 창 · 브라우저 · 같은 버전 · 잘못된 주소는 창 없음 · must 면 막는 창
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본(SB_OUT, 기본 /tmp/outb)을 _uisrv.js(ts1 seed)로 띄움 — 이 시험이 그 폴더의 download/app.json 을 썼다 지움
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const OUT = process.env.SB_OUT || '/tmp/outb', JF = path.join(OUT, 'download', 'app.json'), AF = path.join(OUT, 'download', 'runner-1.2.apk');
const UA0 = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
const put = (j) => { fs.mkdirSync(path.dirname(JF), { recursive: true }); if (j == null) { try { fs.unlinkSync(JF); } catch (e) { /* 없음 */ } } else fs.writeFileSync(JF, typeof j === 'string' ? j : JSON.stringify(j)); };
async function run(b, S, ver, app) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: app ? UA0 + ' RunnerApp/' + ver : UA0.replace('; wv', '').replace(' Version/4.0', '') });
  if (app) await ctx.addInitScript((v) => { const st = { ver: v, ready: true, tok: 'natTok9_' + 'e'.repeat(40), on: true, off: '', bat: true, model: 'SM-S948N', snd: 1, snds: 6 }; const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); const r = m.c === 'state' ? st : m.c === 'takeOpen' ? '' : true; setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } }; window.RunnerApp = R; window.__natSend = (ev) => R.onmessage && R.onmessage({ data: JSON.stringify({ ev: ev, d: null }) }); }, ver);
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
    put({ ver: '1.2', url: 'download/runner-1.2.apk' }); if (!hadA) fs.writeFileSync(AF, 'apk');
    // ① 앱 1.1 → 새 버전 창
    const A = await run(b, S, '1.1', true); let s = await A.st();
    ok(s.on && !s.gate && s.t === '러너 1.2 새 버전' && s.go === '받기' && s.later, '1 앱 1.1 · 최신 1.2 → 「러너 1.2 새 버전」 [받기] [나중에] ' + JSON.stringify(s));
    await A.q.click('#pushPopGo'); await A.q.waitForTimeout(1500);
    s = await A.st();
    ok(A.dl.length === 1 && /\/runner-sb\/download\/runner-1\.2\.apk$/.test(A.dl[0]) && !s.on && /index\.html/.test(A.q.url()), '2 [받기] → 설치파일 주소를 엶 · 창 닫힘 · 화면은 그대로 ' + JSON.stringify(A.dl));
    await A.q.evaluate(() => window.__natSend('resume')); await A.q.waitForTimeout(900);
    ok(!(await A.st()).on, '3 돌아와도 이번에 연 동안은 다시 안 뜸');
    await A.q.reload(); await A.q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }); await A.q.waitForTimeout(3500);
    s = await A.st(); ok(s.on && s.t === '러너 1.2 새 버전', '4 앱을 다시 열면 또 뜸 ' + JSON.stringify(s));
    await A.q.click('#pushPopLater'); await A.q.waitForTimeout(300); await A.q.evaluate(() => window.__natSend('resume')); await A.q.waitForTimeout(900);
    ok(!(await A.st()).on && A.dl.length === 1, '5 [나중에] → 닫힘 · 내려받지 않음');
    ok(!A.errs.length, '6 화면 오류 없음 ' + A.errs.slice(0, 2).join(' | ')); await A.ctx.close();
    // ② 같은 버전 · 더 높은 버전 · 브라우저 → 창 없음
    const B = await run(b, S, '1.2', true); ok(!(await B.st()).on, '7 앱 1.2 (같은 버전) → 창 없음'); await B.ctx.close();
    const B2 = await run(b, S, '1.10', true); ok(!(await B2.st()).on, '8 앱 1.10 > 1.2 (숫자로 비교) → 창 없음'); await B2.ctx.close();
    const W = await run(b, S, '', false); s = await W.st(); ok(!(s.on && /새 버전/.test(s.t)), '9 크롬 기사앱 → 새 버전 창 없음 ' + JSON.stringify(s)); await W.ctx.close();
    // ③ 잘못된 주소 · 깨진 파일 → 창 없음
    put({ ver: '9.9', url: 'https://evil.example/x.apk' }); const C = await run(b, S, '1.1', true); ok(!(await C.st()).on && !C.errs.length, '10 바깥 주소는 무시'); await C.ctx.close();
    put('{깨짐'); const C2 = await run(b, S, '1.1', true); ok(!(await C2.st()).on && !C2.errs.length, '11 깨진 파일은 무시 (오류 없음)'); await C2.ctx.close();
    put(null); const C3 = await run(b, S, '1.1', true); ok(!(await C3.st()).on && !C3.errs.length, '12 파일이 없으면 무시'); await C3.ctx.close();
    // ④ must → 막는 창
    put({ ver: '1.2', url: 'download/runner-1.2.apk', must: true }); const M = await run(b, S, '1.1', true); s = await M.st();
    ok(s.on && s.gate && !s.later && s.t === '러너 1.2 새 버전', '13 must → 막는 창 (나중에 없음) ' + JSON.stringify(s));
    await M.q.click('#pushPopGo'); await M.q.waitForTimeout(1200); s = await M.st();
    ok(M.dl.length === 1 && s.on && s.gate, '14 [받기] 뒤에도 막는 창은 그대로'); await M.ctx.close();
  } finally { put(had); if (!hadA) { try { fs.unlinkSync(AF); } catch (e) { /* 없음 */ } } await b.close(); }
})();
