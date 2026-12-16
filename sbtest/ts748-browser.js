// S748 기사앱 알림 등록 범위: 안드로이드는 서비스 워커를 앱 범위(index.html) 안에 등록 (설치 앱 알림이 「러너S」로) · 아이폰 · PC 는 그대로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const BASE = 'http://127.0.0.1:8765/runner-sb/';
const AND = 'Mozilla/5.0 (Linux; Android 14; SM-S948N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
async function scopes(ua, url, pre) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ userAgent: ua, viewport: { width: 400, height: 800 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  if (pre) { await p.goto(BASE + 'sw.js'); await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); }); await p.waitForTimeout(1000); }
  await p.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(7000);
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
  const a3 = await scopes(AND, BASE + 'index.html', true);
  ok(a3.s.includes(BASE + 'index.html'), '(S748-2) 안드로이드: 옛 …/ 등록이 있어도 index.html 범위를 새로 등록 (정확히 같은 범위만 봄) ' + JSON.stringify(a3.s));
  const SAM = AND.replace('Chrome/131.0.0.0 Mobile', 'SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile');
  const sm = await scopes(SAM, BASE + 'index.html');
  ok(sm.s.includes(BASE) && !sm.s.includes(BASE + 'index.html'), '(S748-2) 삼성인터넷: 예전 범위 그대로 ' + JSON.stringify(sm.s));
  const i = await scopes(IOS, BASE + 'index.html');
  ok(i.s.includes(BASE) && !i.s.includes(BASE + 'index.html'), '아이폰: 예전 범위 그대로 ' + JSON.stringify(i.s));
  // 코드 확인: 옛 등록은 새 토큰을 서버에 등록한 뒤에만 지움 · 관리자(admin/) 등록은 안 건드림
  const src = fs.readFileSync(path.join(process.env.SB_OUT || '/tmp/outb', 'index.html'), 'utf8');
  const i1 = src.indexOf("api('api_pmPushSave'"), i2 = src.indexOf('await swMoved();', i1);
  ok(i1 > 0 && i2 > i1, '옛 등록 지우기는 기기 등록(api_pmPushSave) 뒤');
  ok(/if \(SW_IDX && lsGet\(SW_K\) !== '1' && await swOldDrop\(\)\) lsSet\(SW_K, '1'\)/.test(src) && (src.match(/lsSet\(SW_K/g) || []).length === 1, '(S748-2) 옮김 표시는 옛 등록을 다 지웠을 때만');
  ok(/sub\.unsubscribe\(\)/.test(src) && /state === 'redundant'/.test(src), '(S748-2) 옛 구독 끊기 · 서비스 워커 켜기 실패 처리');
  ok(/3 \* 864e5 && \(!SW_IDX \|\| lsGet\(SW_K\) === '1'\); \} catch/.test(src), '(S748-2) 최근 등록 판정도 옮긴 뒤에만');
  const sw = fs.readFileSync(path.join(process.env.SB_OUT || '/tmp/outb', 'sw.js'), 'utf8');
  ok(/const BASE = new URL\('\.\/', self\.registration\.scope\)\.href/.test(sw) && !/indexOf\(self\.registration\.scope\)/.test(sw), '(S748-2) sw.js: 앱 화면 판단은 폴더(…/) 기준');
  ok(/Promise\.all\(\[rc, app\.focus\(\)\]\)/.test(sw) && /Promise\.all\(\[rc, self\.clients\.openWindow\(url\)\]\)/.test(sw), '(S748-2) sw.js: 누름 기록이 끝날 때까지 기다림');
  ok(/r\.scope !== root/.test(src) && /new URL\('\.\/', location\.href\)\.href/.test(src), '지우는 건 …/ 범위 하나뿐 (admin/ 등 제외)');
})();
