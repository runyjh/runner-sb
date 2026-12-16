// (S765) 러너 관리자 앱(안드로이드 APK) 화면 쪽: 앱 안에서만 🔔 휴대폰 알림 · 로그인하면 폰 등록 · 종류 끄기 저장 · 알림 눌러 열기 · 새 버전 창
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 (SB_OUT=/tmp/outb)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-S948N Build/BP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
const TOK = 'admTok_' + 'a'.repeat(40);
async function open(b, app, o) {
  o = o || {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: app ? UA + ' RunnerAdmin/1.0' : UA.replace('; wv', '').replace(' Version/4.0', '') });
  if (app) await ctx.addInitScript((a) => {
    const st = { ver: '1.0', ready: true, tok: a.tok, on: a.on, off: a.on ? '' : 'app', bat: true, model: 'SM-S948N', snd: 1, snds: 6, lock: false, lockOk: a.secure };
    window.__nat = [];
    const R = { onmessage: null, postMessage: (t) => { const m = JSON.parse(t); window.__nat.push(m); let r = true; if (m.c === 'state') r = st; else if (m.c === 'takeOpen') { r = window.__open || ''; window.__open = ''; } else if (m.c === 'lock') { r = !!(m.a && m.a.on) && a.secure; st.lock = r; } setTimeout(() => { if (R.onmessage) R.onmessage({ data: JSON.stringify({ id: m.id, r: r }) }); }, 5); } };
    window.__open = a.open || '';
    window.RunnerApp = R;
  }, { tok: TOK, on: o.on !== false, secure: !!o.secure, open: o.open || '' });
  if (o.upd) await ctx.route('**/download/admin.json*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o.upd) }));
  const p = await ctx.newPage(); const calls = []; p.on('dialog', (d) => d.dismiss());
  p.on('request', (r) => { if (r.method() === 'POST') { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn) calls.push(j); } catch (e) { /* 무시 */ } } });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForSelector('#app:not(.hidden)', { timeout: 30000 });
  return { ctx, p, calls };
}
const devs = () => evq("JSON.stringify(admPushRead_().d.map(function (x) { return x.a + ':' + x.t.slice(0, 7) + ':' + x.m; }))");
(async () => {
  const b = await chromium.launch();
  // 1) 브라우저: 메뉴 없음 · 등록 안 함
  let W = await open(b, false);
  await W.p.waitForTimeout(2500);
  ok(await W.p.evaluate(() => document.querySelector('#anOpen').classList.contains('hidden') && document.querySelector('#anMm').classList.contains('hidden')), '1 브라우저에서는 🔔 휴대폰 알림 메뉴가 안 보임');
  ok(!W.calls.some((c) => /^adm_push/.test(c.fn)), '2 브라우저에서는 폰 등록을 부르지 않음');
  await W.ctx.close();
  // 2) 앱: 로그인 뒤 폰 등록
  let A = await open(b, true, { secure: true });
  for (let i = 0; i < 40 && !A.calls.some((c) => c.fn === 'adm_pushReg'); i++) await A.p.waitForTimeout(250);
  const reg = A.calls.find((c) => c.fn === 'adm_pushReg');
  ok(!!reg && reg.args[1] === TOK && reg.args[2] === 'SM-S948N', '3 앱: 로그인하면 이 폰을 등록 (adm_pushReg) ' + JSON.stringify(reg && reg.args.slice(1)));
  await A.p.waitForTimeout(600);
  const d1 = await devs();
  ok(d1.length === 1 && /:admTok_:SM-S948N$/.test(d1[0]), '4 서버에 등록됨 ' + JSON.stringify(d1));
  ok(await A.p.evaluate(() => !document.querySelector('#anMm').classList.contains('hidden') && document.querySelector('#aInstM').classList.contains('hidden')), '5 앱: 🔔 메뉴 보임 · 「홈 화면에 관리자 앱 설치」는 안 보임');
  ok(await A.p.evaluate(() => window.__nat.some((m) => m.c === 'reg' && m.a && m.a.tk && m.a.md === 'SM-S948N')), '6 앱에 다시 등록용 정보(로그인 · 기종)를 맡김');
  // 3) 설정 창
  await A.p.evaluate(() => document.querySelector('#anOpen').click());
  await A.p.waitForSelector('#anKinds input[data-ank]', { timeout: 15000 });
  const ui = await A.p.evaluate(() => ({ st: document.querySelector('#anState').textContent, cls: document.querySelector('#anState').className, n: document.querySelectorAll('#anKinds input[data-ank]').length, all: Array.from(document.querySelectorAll('#anKinds input[data-ank]')).every((x) => x.checked), night: document.querySelector('#anNight').checked, devs: document.querySelector('#anDevs').textContent, lock: !document.querySelector('#anLock').closest('.an-it').classList.contains('hidden') }));
  ok(/ok/.test(ui.cls) && /SM-S948N/.test(ui.st) && ui.n === 5 && ui.all && ui.night && /이 폰/.test(ui.devs) && ui.lock, '7 설정 창: 받는 중 표시 · 종류 5개 켬 · 밤 시간 켬 · 이 폰 표시 · 앱 잠금 줄 ' + JSON.stringify(ui));
  await A.p.evaluate(() => document.querySelector('#anKinds input[data-ank="doc"]').click());
  for (let i = 0; i < 40 && !A.calls.some((c) => c.fn === 'adm_pushSet'); i++) await A.p.waitForTimeout(250);
  await A.p.waitForTimeout(500);
  const c1 = await evq("JSON.stringify(admPushRead_().c)");
  ok(Object.keys(c1).length === 1 && c1[Object.keys(c1)[0]].off.doc === 1, '8 자료 제출 끄기 → 서버에 내 설정으로 저장 ' + JSON.stringify(c1));
  await A.p.evaluate(() => document.querySelector('#anLock').click());
  await A.p.waitForTimeout(300);
  ok(await A.p.evaluate(() => document.querySelector('#anLock').checked && window.__nat.some((m) => m.c === 'lock' && m.a.on === true)), '9 앱 잠금 켜기 → 앱에 전달');
  await A.p.evaluate(() => document.querySelector('#anTest').click());
  for (let i = 0; i < 40 && !A.calls.some((c) => c.fn === 'adm_pushTest'); i++) await A.p.waitForTimeout(250);
  ok(A.calls.some((c) => c.fn === 'adm_pushTest'), '10 시험 알림 보내기 → adm_pushTest');
  // 4) 로그아웃 → 앱의 등록 정보 지움 · 서버 폰 지움
  await A.p.evaluate(() => { document.querySelector('#anModal').classList.add('hidden'); document.querySelector('#logoutBtn').click(); });
  await A.p.waitForTimeout(1500);
  ok(await A.p.evaluate(() => window.__nat.some((m) => m.c === 'reg' && m.a === null)), '11 로그아웃 → 앱에 맡긴 등록 정보 지움');
  const d2 = await devs();
  ok(d2.length === 0, '12 로그아웃 → 서버의 폰 등록 지움 ' + JSON.stringify(d2));
  await A.ctx.close();
  // 5) 알림을 눌러 열림 → 그 메뉴로 · 화면 잠금이 없는 폰은 앱 잠금 못 켬
  A = await open(b, true, { open: 'pumasi', secure: false });
  for (let i = 0; i < 40; i++) { if (await A.p.evaluate(() => !!document.querySelector('#view-pumasi') && !document.querySelector('#view-pumasi').classList.contains('hidden'))) break; await A.p.waitForTimeout(250); }
  ok(await A.p.evaluate(() => !document.querySelector('#view-pumasi').classList.contains('hidden')), '13 품앗이 알림을 눌러 열면 품앗이 메뉴로');
  await A.p.evaluate(() => document.querySelector('#anOpen').click());
  await A.p.waitForSelector('#anKinds input[data-ank]', { timeout: 15000 });
  await A.p.evaluate(() => document.querySelector('#anLock').click());
  await A.p.waitForTimeout(300);
  ok(await A.p.evaluate(() => !document.querySelector('#anLock').checked), '14 화면 잠금이 없는 폰: 앱 잠금이 켜지지 않음 (안내)');
  await A.ctx.close();
  // 6) 앱 알림이 꺼져 있으면 등록 안 함 · 「알림 켜기」
  A = await open(b, true, { on: false });
  await A.p.waitForTimeout(2500);
  ok(!A.calls.some((c) => c.fn === 'adm_pushReg'), '15 앱 알림이 꺼진 폰은 등록하지 않음');
  ok(A.calls.filter((c) => c.fn === 'adm_pushUnreg').length === 1 && await A.p.evaluate(() => window.__nat.some((m) => m.c === 'reg' && m.a === null) && !window.__nat.some((m) => m.c === 'reg' && m.a)), '15b (S765-2) 알림이 꺼진 폰: 서버 등록을 한 번 지우고 · 앱에 로그인을 맡기지 않음');
  await A.p.evaluate(() => document.querySelector('#anOpen').click());
  await A.p.waitForSelector('#anAsk', { timeout: 15000 });
  await A.p.evaluate(() => document.querySelector('#anAsk').click());
  await A.p.waitForTimeout(200);
  ok(await A.p.evaluate(() => window.__nat.some((m) => m.c === 'askNotify')), '16 「알림 켜기」 → 앱이 휴대폰 허용 창을 띄움');
  await A.ctx.close();
  // 7) 새 버전 창
  A = await open(b, true, { upd: { ver: '1.1', url: 'admin-1.1.apk' } });
  await A.p.waitForSelector('#anUpd:not(.hidden)', { timeout: 15000 }).catch(() => {});
  ok(await A.p.evaluate(() => !document.querySelector('#anUpd').classList.contains('hidden') && /1\.1/.test(document.querySelector('#anUpdT').textContent) && !document.querySelector('#anUpdNo').classList.contains('hidden')), '17 새 버전(1.1 > 1.0) → 「새 버전」 창 · 나중에 가능');
  await A.ctx.close();
  A = await open(b, true, { upd: { ver: '1.0', url: 'admin-1.0.apk' } });
  await A.p.waitForTimeout(2500);
  ok(await A.p.evaluate(() => document.querySelector('#anUpd').classList.contains('hidden')), '18 같은 버전이면 창 없음');
  await A.ctx.close();
  A = await open(b, true, { upd: { ver: '9.0', url: 'https://evil.example/x.apk' } });
  await A.p.waitForTimeout(2500);
  ok(await A.p.evaluate(() => document.querySelector('#anUpd').classList.contains('hidden')), '19 주소가 이상한 새 버전 정보는 무시');
  await A.ctx.close();
  // (S765-2) 꼭 받아야 하는 버전: 「나중에」 없음 · [받기]를 눌러도 창이 남음
  A = await open(b, true, { upd: { ver: '2.0', url: 'admin-2.0.apk', must: true } });
  await A.ctx.route('**/download/*.apk', (r) => r.fulfill({ status: 204 }));
  await A.p.waitForSelector('#anUpd:not(.hidden)', { timeout: 15000 }).catch(() => {});
  await A.p.evaluate(() => document.querySelector('#anUpdGo').click());
  await A.p.waitForTimeout(600);
  ok(await A.p.evaluate(() => !document.querySelector('#anUpd').classList.contains('hidden') && document.querySelector('#anUpdNo').classList.contains('hidden')), '20 (S765-2) 꼭 받아야 하는 버전은 [받기] 뒤에도 창이 남음');
  await A.ctx.close();
  await b.close();
})();
