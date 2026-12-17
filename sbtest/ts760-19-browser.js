// (S760-19) 러너 앱 당겨서 새로고침: 웹이 「당겨도 되는 자리」를 맞게 알리는지 (앱 흉내: RunnerApp.postMessage 가로챔)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움 (로그인 화면만 씀)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const run = async (ua) => {
    const cx = await b.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S948N) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 ' + ua });
    const q = await cx.newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message));
    await q.addInitScript(() => { window.__pm = []; window.RunnerApp = { postMessage: (s) => { try { const m = JSON.parse(s); if (m.c === 'pull') window.__pm.push(m.a); else setTimeout(() => { try { window.RunnerApp.onmessage({ data: JSON.stringify({ id: m.id, r: null }) }); } catch (e) {} }, 0); } catch (e) {} } }; });
    await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
    const tap = async (sel) => { await q.evaluate(() => { window.__pm = []; }); const r = await q.evaluate((s) => { const e = typeof s === 'string' ? document.querySelector(s) : null; const x = e.getBoundingClientRect(); return [x.left + 3, x.top + 3]; }, sel); const c = await cx.newCDPSession(q); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await q.waitForTimeout(150); return q.evaluate(() => window.__pm); };
    return { q, tap, errs, cx };
  };
  let t = await run('RunnerApp/1.3');
  let m = await t.tap('.view.on');
  ok(m.length === 1 && m[0].ok === true && m[0].x > 0, '1 빈 로그인 화면 맨 위: 당겨도 됨 ' + JSON.stringify(m));
  m = await t.tap('#lgId');
  ok(m.length === 1 && m[0].ok === false, '2 입력 칸을 누르면 안 됨 ' + JSON.stringify(m));
  await t.q.evaluate(() => { document.activeElement && document.activeElement.blur(); document.getElementById('lgId').value = 'abc'; });
  m = await t.tap('.view.on');
  ok(m.length === 1 && m[0].ok === false, '3 쓰던 글이 있으면 안 됨 ' + JSON.stringify(m));
  await t.q.evaluate(() => { document.getElementById('lgId').value = ''; const d = document.createElement('div'); d.id = 'pT'; d.style.cssText = 'overflow-x:auto;white-space:nowrap;width:200px'; d.innerHTML = '<span id="pTi" style="display:inline-block;width:600px">옆으로 미는 줄</span>'; document.querySelector('.view.on').appendChild(d); const f = document.createElement('div'); f.id = 'pF'; f.style.cssText = 'position:fixed;left:0;bottom:0;width:100%;height:40px'; document.body.appendChild(f); });
  m = await t.tap('#pTi');
  ok(m.length === 1 && m[0].ok === false, '4 옆으로 밀리는 칸 안은 안 됨 ' + JSON.stringify(m));
  m = await t.tap('#pF');
  ok(m.length === 1 && m[0].ok === false, '5 고정된 막대 · 떠 있는 창 안은 안 됨 ' + JSON.stringify(m));
  ok(!t.errs.length, '6 화면 오류 없음 ' + t.errs.slice(0, 2).join(' | '));
  await t.cx.close();
  t = await run('RunnerApp/1.2');
  m = await t.tap('.view.on');
  ok(m.length === 0, '7 예전 앱(1.2)에는 알리지 않음 ' + JSON.stringify(m));
  await t.cx.close();
  t = await run('RunnerApp/1.10');
  m = await t.tap('.view.on');
  ok(m.length === 1, '8 1.10 도 1.3 보다 새 버전으로 읽음 ' + JSON.stringify(m));
  await b.close();
})();
