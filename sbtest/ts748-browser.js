// S748 기사앱 알림 등록 범위: 안드로이드는 서비스 워커를 앱 범위(index.html) 안에 등록 (설치 앱 알림이 「러너S」로) · 아이폰 · PC 는 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const BASE = 'http://127.0.0.1:8765/runner-sb/';
const AND = 'Mozilla/5.0 (Linux; Android 14; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
async function scopes(ua, url) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: ua, viewport: { width: 400, height: 800 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(7000);
  const s = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope));
  await b.close();
  return { s, errs };
}
(async () => {
  const a = await scopes(AND, BASE + 'index.html');
  ok(a.s.includes(BASE + 'index.html') && !a.s.includes(BASE), '안드로이드: 등록 범위 = index.html ' + JSON.stringify(a.s));
  ok(!a.errs.length, '안드로이드: 화면 오류 없음 ' + a.errs.slice(0, 2).join(' | '));
  const a2 = await scopes(AND, BASE);
  ok(a2.s.includes(BASE + 'index.html'), '안드로이드: 폴더 주소(…/)로 열어도 index.html 범위로 등록 ' + JSON.stringify(a2.s));
  const i = await scopes(IOS, BASE + 'index.html');
  ok(i.s.includes(BASE) && !i.s.includes(BASE + 'index.html'), '아이폰: 예전 범위 그대로 ' + JSON.stringify(i.s));
  // 코드 확인: 옛 등록은 새 토큰을 서버에 등록한 뒤에만 지움 · 관리자(admin/) 등록은 안 건드림
  const src = fs.readFileSync(path.join(process.env.SB_OUT || '/tmp/outb', 'index.html'), 'utf8');
  const i1 = src.indexOf("api('api_pmPushSave'"), i2 = src.indexOf('await swOldDrop(); lsSet(SW_K', i1);
  ok(i1 > 0 && i2 > i1, '옛 등록 지우기는 기기 등록(api_pmPushSave) 뒤');
  ok(/r\.scope === root/.test(src) && /new URL\('\.\/', location\.href\)\.href/.test(src), '지우는 건 …/ 범위 하나뿐 (admin/ 등 제외)');
})();
