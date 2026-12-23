// (S917) 러너 관리자 앱: 🔔 휴대폰 알림 설정에서 알림음 고르기 · 1.3 = 28가지(사장님 결재 말소리 포함) · 1.2 = 26가지 · 브라우저에는 없음
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 (SB_OUT=<그 사본>) · 화면 사진: SHOT=<파일.png>
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
async function open(b, snds) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, userAgent: snds ? UA + ' RunnerAdmin/1.3' : UA.replace('; wv', '') });
  if (snds) await ctx.addInitScript((n) => {
    const st = { ver: '1.3', ready: true, tok: 'admTok_' + 'a'.repeat(40), on: true, off: '', bat: true, model: 'SM-S948N', snd: 1, snds: n, lock: false, lockOk: true };
    window.__nat = [];
    const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push(m); let r = true; if (m.c === 'state') r = Object.assign({}, st); else if (m.c === 'takeOpen') r = ''; else if (m.c === 'snd') { st.snd = m.a.k; r = m.a.k; } setTimeout(() => R.onmessage && R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }), 5); } };
    window.RunnerApp = R;
  }, snds);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  await p.evaluate(() => document.querySelector('#anOpen').click());
  await p.waitForSelector('#anKinds input[data-ank]', { state: 'attached', timeout: 15000 });
  return { ctx, p, errs };
}
const names = (p) => p.evaluate(() => Array.from(document.querySelectorAll('#anSndList button span:first-child')).map((x) => x.textContent));
(async () => {
  const b = await chromium.launch();
  let A = await open(b, 28);
  ok(await A.p.isVisible('#anSnd') && !(await A.p.isVisible('#anSndList')), '1 알림음 줄이 보이고 목록은 접혀 있음');
  ok((await A.p.textContent('#anSndNow')) === '띠링 러너왔숑', '2 지금 소리 이름 표시');
  await A.p.click('#anSnd');
  const n = await names(A.p);
  ok(n.length === 28 && n[26] === '여자 사장님 결재사항 있어요' && n[27] === '남자 사장님 결재사항 있어요', '3 1.3: 28가지 · 끝에 사장님 결재 말소리 2개');
  if (process.env.SHOT) await A.p.screenshot({ path: process.env.SHOT });
  await A.p.click('#anSndList button[data-ansnd="27"]');
  await A.p.waitForTimeout(400);
  const m = await A.p.evaluate(() => window.__nat.filter((x) => x.c === 'snd' || x.c === 'sndPlay').map((x) => x.c + ':' + x.a.k));
  ok(m.join() === 'sndPlay:27,snd:27' && (await A.p.textContent('#anSndNow')) === '여자 사장님 결재사항 있어요', '4 누르면 들려 주고 바꿈 ' + m.join());
  ok(await A.p.getAttribute('#anSndList button[data-ansnd="27"]', 'aria-checked') === 'true', '5 고른 칸에 표시');
  await A.p.click('#anSndList button[data-ansnd="27"]');
  await A.p.waitForTimeout(200);
  ok((await A.p.evaluate(() => window.__nat.filter((x) => x.c === 'snd').length)) === 1, '6 같은 소리를 다시 누르면 듣기만');
  ok(await A.p.evaluate(() => { const b2 = document.querySelector('#anModal .m-box'); return b2.scrollWidth <= b2.clientWidth + 1; }), '7 좁은 화면에서 옆으로 넘치지 않음');
  ok(!A.errs.length, '8 화면 오류 없음 ' + A.errs.join());
  await A.ctx.close();
  A = await open(b, 26);
  await A.p.click('#anSnd');
  ok((await names(A.p)).length === 26, '9 1.2 앱: 26가지');
  await A.ctx.close();
  A = await open(b, 0);
  ok(!(await A.p.isVisible('#anSnd')), '10 브라우저에는 알림음 줄 없음');
  await A.ctx.close();
  await b.close();
})();
