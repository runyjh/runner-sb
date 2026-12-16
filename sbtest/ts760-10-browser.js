// (S760-10) 러너 앱(설치파일) 보내기: 관리자 앱확인 › 📱 기사앱 상태 줄의 [📦 앱 보내기] → 그 기사만 안드로이드 크롬 기사앱에 「러너 앱 받기」 창 · 취소 · PC/아이폰/안 고른 기사는 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본(SB_OUT, 기본 /tmp/outb)을 _uisrv.js(ts1 seed)로 띄움 — 이 시험이 그 폴더의 download/app.json 을 썼다 지움
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const OUT = process.env.SB_OUT || '/tmp/outb', JF = path.join(OUT, 'download', 'app.json');
const AND = 'Mozilla/5.0 (Linux; Android 16; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
async function drv(b, u, ua) {
  const ctx = await b.newContext(ua ? { viewport: { width: 390, height: 844 }, userAgent: ua } : { viewport: { width: 1280, height: 800 } });
  const q = await ctx.newPage(); const errs = [], dl = []; q.on('pageerror', (e) => errs.push(e.message)); q.on('dialog', (d) => d.dismiss());
  q.on('request', (r) => { if (/\.apk$/.test(r.url())) dl.push(r.url()); });
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html', { waitUntil: 'domcontentloaded' }); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 });
  const st = () => q.evaluate(() => { const p = document.getElementById('pushPop'); return { on: !p.classList.contains('hidden'), t: document.getElementById('pushPopT').textContent, go: document.getElementById('pushPopGo').textContent, later: !document.getElementById('pushPopLater').classList.contains('hidden') }; });
  for (let i = 0; i < 24 && !/러너 앱 받기/.test((await st()).on ? (await st()).t : ''); i++) await q.waitForTimeout(250);
  await q.waitForTimeout(500);
  return { ctx, q, errs, dl, st };
}
(async () => {
  const S = await evq(`var out = {};
try {
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인' && o.loginId; });
  out.u = [0, 1].map(function (i) { var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[i].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' }); return { id: D[i].id, loginId: D[i].loginId, name: D[i].name }; });
  PropertiesService.getScriptProperties().deleteProperty('APP_INV');
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', S.err); process.exitCode = 1; return; }
  const had = fs.existsSync(JF) ? fs.readFileSync(JF, 'utf8') : null;
  fs.mkdirSync(path.dirname(JF), { recursive: true }); fs.writeFileSync(JF, JSON.stringify({ ver: '1.2', url: 'download/runner-1.2.apk' }));
  const b = await chromium.launch();
  try {
    // ① 보내기 전: 창 없음
    const A0 = await drv(b, S.u[0], AND); ok(!/러너 앱 받기/.test((await A0.st()).t) || !(await A0.st()).on, '1 보내기 전: 「러너 앱 받기」 창 없음'); await A0.ctx.close();
    // ② 관리자: 앱확인 › 📱 기사앱 상태 › [📦 앱 보내기]
    const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
    const perr = []; p.on('pageerror', (e) => perr.push(e.message)); p.on('dialog', (d) => d.dismiss());
    await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
    await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
    await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
    await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
    await p.$eval('.nav a[data-view="applog"]', (a) => a.click());
    await p.waitForSelector('#alTabs [data-alt="app"]', { timeout: 30000 }); await p.click('#alTabs [data-alt="app"]');
    const sel = '#alBody [data-apinv="' + S.u[0].id + '"]';
    await p.waitForSelector(sel, { timeout: 30000 });
    const b0 = await p.$eval(sel, (x) => [x.textContent, x.dataset.on || '']);
    ok(b0[0] === '📦 앱 보내기' && b0[1] === '', '2 줄마다 [📦 앱 보내기] ' + JSON.stringify(b0));
    const fit = await p.evaluate(() => [...document.querySelectorAll('#alBody .aps-row:not(.aps-h)')].slice(0, 30).every((r) => { const bt = r.querySelector('.bt'), R = r.getBoundingClientRect(); return [...bt.querySelectorAll('button')].every((x) => { const c = x.getBoundingClientRect(); return c.right <= R.right + 1 && c.left >= R.left && x.scrollWidth <= x.clientWidth + 1; }); }));
    ok(fit, '3 단추 둘이 줄 안에 들어감 (잘림 없음)');
    await p.click(sel); await p.waitForTimeout(1500);
    const b1 = await p.$eval(sel, (x) => [x.textContent, x.dataset.on || '', x.title]);
    const inv1 = await evq(`JSON.stringify(appInvMap_())`);
    ok(b1[0] === '앱 보냄 ✕' && b1[1] === '1' && /보냄 · 누르면 취소/.test(b1[2]) && !!inv1[S.u[0].id] && Object.keys(inv1).length === 1, '4 누르면 그 기사만 대상 · 단추가 「앱 보냄 ✕」 ' + JSON.stringify(b1));
    if (process.env.SHOT) await (await p.$('#view-applog')).screenshot({ path: process.env.SHOT });
    // ③ 그 기사: 안드로이드 크롬 → 창 · [받기] → 설치파일
    const A = await drv(b, S.u[0], AND); let s = await A.st();
    ok(s.on && s.t === '러너 앱 받기' && s.go === '받기' && s.later, '5 고른 기사의 안드로이드 크롬 기사앱 → 「러너 앱 받기」 [받기] [나중에] ' + JSON.stringify(s));
    await A.q.click('#pushPopGo'); await A.q.waitForTimeout(1200);
    ok(A.dl.length === 1 && /\/runner-sb\/download\/runner-1\.2\.apk$/.test(A.dl[0]) && !(await A.st()).on, '6 [받기] → 설치파일 주소를 엶 · 창 닫힘 ' + JSON.stringify(A.dl));
    ok(!A.errs.length, '7 화면 오류 없음 ' + A.errs.slice(0, 2).join(' | ')); await A.ctx.close();
    // ④ 안 고른 기사 · PC → 창 없음
    const B = await drv(b, S.u[1], AND); s = await B.st(); ok(!(s.on && /러너 앱 받기/.test(s.t)), '8 안 고른 기사는 그대로 ' + JSON.stringify(s)); await B.ctx.close();
    const C = await drv(b, S.u[0], ''); s = await C.st(); ok(!(s.on && /러너 앱 받기/.test(s.t)), '9 고른 기사라도 PC 에서는 창 없음 ' + JSON.stringify(s)); await C.ctx.close();
    // ④-2 (S760-12) 보내기 전에 이미 켜 둔 기사앱: 다시 볼 때(5분 뒤) 창이 뜸 · 5분 안에는 다시 묻지 않음
    await evq(`var m = appInvMap_(); delete m['${S.u[1].id}']; PropertiesService.getScriptProperties().setProperty('APP_INV', JSON.stringify(m)); 1`);
    const K = await drv(b, S.u[1], AND); const kc = []; K.q.on('request', (r) => { try { const j = JSON.parse(r.postData() || '{}'); if (j.fn === 'api_appState') kc.push(1); } catch (e) { /* 무시 */ } });
    await evq(`var m = appInvMap_(); m['${S.u[1].id}'] = Date.now(); PropertiesService.getScriptProperties().setProperty('APP_INV', JSON.stringify(m)); 1`);
    await K.q.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await K.q.waitForTimeout(800);
    ok(kc.length === 0 && !(await K.st()).on, '9b 5분 안에는 다시 묻지 않음');
    await K.q.evaluate(() => { const o = Date.now; Date.now = () => o() + 301000; document.dispatchEvent(new Event('visibilitychange')); });
    for (let i = 0; i < 20 && !(await K.st()).on; i++) await K.q.waitForTimeout(250);
    s = await K.st(); ok(kc.length === 1 && s.on && s.t === '러너 앱 받기', '9c 켜 둔 기사앱도 5분 뒤 다시 보면 창이 뜸 (예전: 6시간) ' + JSON.stringify(s)); await K.ctx.close();
    await evq(`var m = appInvMap_(); delete m['${S.u[1].id}']; PropertiesService.getScriptProperties().setProperty('APP_INV', JSON.stringify(m)); 1`);
    // ⑤ 취소
    await p.click(sel); await p.waitForTimeout(1500);
    const b2 = await p.$eval(sel, (x) => x.textContent), inv2 = await evq(`JSON.stringify(appInvMap_())`);
    ok(b2 === '📦 앱 보내기' && !inv2[S.u[0].id], '10 다시 누르면 취소 ' + b2);
    const A2 = await drv(b, S.u[0], AND); s = await A2.st(); ok(!(s.on && /러너 앱 받기/.test(s.t)), '11 취소하면 창 없음'); await A2.ctx.close();
    // ⑥ 러너 앱으로 여는 기사 줄에는 단추 없음
    await evq(`var m = appStateMap_(); m['${S.u[1].id}'] = { s: 'app', at: Date.now(), dev: '러너앱 1.2', app: { at: Date.now(), dev: '러너앱 1.2' }, web: null, inst: 0, ver: '' }; PropertiesService.getScriptProperties().setProperty(APP_ST.PROP, JSON.stringify(m)); 1`);
    await p.$eval('.nav a[data-view="drivers"]', (a) => a.click()); await p.waitForTimeout(500); await p.$eval('.nav a[data-view="applog"]', (a) => a.click());
    await p.waitForSelector(sel, { timeout: 30000 }); await p.waitForTimeout(1500);
    for (let i = 0; i < 90 && (await p.$('#alBody [data-apinv="' + S.u[1].id + '"]')); i++) { await p.waitForTimeout(500); }
    ok(!(await p.$('#alBody [data-apinv="' + S.u[1].id + '"]')) && !!(await p.$('#alBody [data-alpv="' + S.u[1].id + '"]')), '12 러너 앱을 쓰는 기사 줄에는 [앱 보내기] 없음 ([보기]는 그대로)');
    ok(!perr.length, '13 관리자 화면 오류 없음 ' + perr.slice(0, 2).join(' | '));
  } finally { if (had == null) { try { fs.unlinkSync(JF); } catch (e) { /* 없음 */ } } else fs.writeFileSync(JF, had); await b.close(); }
})();
