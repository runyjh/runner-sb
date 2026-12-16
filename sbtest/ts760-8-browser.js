// (S760-8) 러너 앱: 절전에서 빼지 않으면 뺄 때까지 막는 창 · 3번 눌러도 안 되는 폰만 [나중에] (이번만 넘김 · 다시 열면 또 막음)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 RunnerApp/1.1';
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.u = { id: D[0].id, loginId: D[0].loginId };
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: UA });
  await ctx.addInitScript(() => {
    window.__nat = []; window.__natState = { ver: '1.1', ready: true, tok: 'natTok8_' + 'd'.repeat(40), on: true, off: '', bat: false, model: 'SM-S948N' };
    const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push([m.c, m.a]); let r = true; if (m.c === 'state') r = window.__natState; else if (m.c === 'takeOpen') r = ''; setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } };
    window.RunnerApp = R;
    window.__natSend = (ev, d) => R.onmessage && R.onmessage({ data: JSON.stringify({ ev: ev, d: d || null }) });
  });
  const q = await ctx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  const open = async (login) => {
    if (login) { await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn'); } else await q.reload();
    await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
    for (let i = 0; i < 60 && !(await q.evaluate(() => !document.getElementById('pushPop').classList.contains('hidden'))); i++) await q.waitForTimeout(250);
  };
  const st = () => q.evaluate(() => { const h = (i) => document.getElementById(i).classList.contains('hidden'), p = document.getElementById('pushPop'); return { on: !p.classList.contains('hidden'), gate: p.classList.contains('gate'), t: document.getElementById('pushPopT').textContent, go: document.getElementById('pushPopGo').textContent, later: !h('pushPopLater'), no: !h('pushPopNo') }; });
  const resume = async () => { await q.evaluate(() => window.__natSend('resume')); await q.waitForTimeout(700); };
  await open(true);
  let s = await st();
  ok(s.on && s.gate && s.t === '절전에서 러너를 빼 주세요' && s.go === '절전에서 빼기' && !s.later && !s.no, '1 절전에서 안 뺐으면 막는 창 · 나중에/확인 없음 ' + JSON.stringify(s));
  ok(await q.evaluate(() => { const p = document.getElementById('pushPop'), r = p.getBoundingClientRect(); const e = document.elementFromPoint(20, 400); return r.width >= innerWidth - 2 && r.height >= innerHeight - 2 && p.contains(e); }), '2 창이 화면 전체를 덮음 (뒤 화면 못 누름)');
  await q.keyboard.press('Escape'); await q.mouse.click(10, 10); await q.waitForTimeout(200);
  ok((await st()).on, '3 Esc · 바깥을 눌러도 안 닫힘');
  for (let i = 1; i <= 2; i++) { await q.click('#pushPopGo'); await q.waitForTimeout(200); await resume(); }
  s = await st();
  ok(s.on && !s.later && (await q.evaluate(() => window.__nat.filter((x) => x[0] === 'askBattery').length)) === 2, '4 2번 눌러도 안 빼면 계속 막음 · [나중에] 없음 ' + JSON.stringify(s));
  await q.click('#pushPopGo'); await q.waitForTimeout(200);
  s = await st(); ok(s.on && s.later, '4c (S760-11) 3번째 누르면 돌아옴 소식이 없어도 바로 [나중에] ' + JSON.stringify(s));
  await resume();
  s = await st();
  ok(s.on && s.later && !s.no, '5 3번 눌러도 안 되면 [나중에]가 나옴 ' + JSON.stringify(s));
  await q.click('#pushPopLater'); await q.waitForTimeout(300); await resume();
  s = await st();
  ok(!s.on && !s.gate, '6 [나중에] → 이번에는 넘어감 (돌아와도 다시 안 막음) ' + JSON.stringify(s));
  await open(false);
  s = await st();
  ok(s.on && s.gate && s.t === '절전에서 러너를 빼 주세요' && !s.later, '7 앱을 다시 열면 또 막음 (날짜로 미루지 않음) ' + JSON.stringify(s));
  await q.click('#pushPopGo'); await q.waitForTimeout(200);
  await q.evaluate(() => { window.__natState.bat = true; window.__natSend('resume'); }); await q.waitForTimeout(900);
  s = await st();
  ok(!s.on && !s.gate, '8 절전에서 빼고 돌아오면 창이 저절로 닫힘 ' + JSON.stringify(s));
  ok(await q.evaluate(() => localStorage.getItem('runner.natBatAsk') === null), '9 「14일 뒤 다시」 기억을 더 쓰지 않음');
  ok(!errs.length, '10 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await ctx.close(); await b.close();
})();
