// S688 답 검색: 찾기(Ctrl+K)에 노선 코드 → 캠프별 하루 평균 물량 · 요일 평균 · 한 달 합계 · 기본 노선 기사 / 기사 이름 하나 → 캠프 · 노선 · 상태 · 연락처
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
async function open(b, opt) {
  const p = await (await b.newContext(opt)).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4500); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  return { p, errs };
}
(async () => {
  const b = await chromium.launch();
  const { p, errs } = await open(b, { viewport: { width: 1440, height: 900 } });
  await p.evaluate(() => document.getElementById('gsBtn').click()); await p.waitForTimeout(300);
  await p.fill('#gsQ', '200A 수량'); await p.waitForTimeout(3000);
  const a = await p.evaluate(() => ({ vis: !document.getElementById('gsAns').classList.contains('hidden'), n: document.querySelectorAll('#gsAns .gs-ac').length, t: document.getElementById('gsAns').textContent, none: /없습니다/.test(document.getElementById('gsList').textContent) }));
  ok(a.vis && a.n >= 1 && /하루 평균\s*[\d,]+/.test(a.t) && /한 달 합계/.test(a.t), '1 노선 코드 → 하루 평균 물량 ' + a.t.slice(0, 120));
  ok(!a.none, '2 답이 있으면 "없습니다" 문장 없음');
  await p.screenshot({ path: '/tmp/big/s688_route.png' });
  await p.fill('#gsQ', 'drv005'); await p.waitForTimeout(1500);
  const d = await p.evaluate(() => document.getElementById('gsAns').textContent);
  ok(/캠프 · 노선/.test(d) && /연락처\s*010-/.test(d), '3 기사 아이디 하나 → 캠프 · 노선 · 연락처 ' + d.slice(0, 100));
  await p.screenshot({ path: '/tmp/big/s688_drv.png' });
  await p.fill('#gsQ', '산재'); await p.waitForTimeout(500);
  const m = await p.evaluate(() => [document.getElementById('gsAns').classList.contains('hidden'), document.querySelectorAll('#gsList .gs-i').length]);
  ok(m[0] && m[1] > 0, '4 메뉴 찾기는 예전 그대로 (답 칸 없음) ' + JSON.stringify(m));
  await p.fill('#gsQ', '999Z'); await p.waitForTimeout(800);
  ok(/정산서에 없는 노선/.test(await p.$eval('#gsAns', (e) => e.textContent)), '5 없는 노선 코드');
  ok(await p.$eval('.gs-foot', (e) => getComputedStyle(e).display === 'none'), '6 PC: 키 안내 줄 숨김');
  ok(!errs.length, '7 오류 없음 ' + errs.join(' | '));
  const mo = await open(b, devices['iPhone 13']);
  await mo.p.evaluate(() => document.getElementById('gsBtn').click()); await mo.p.waitForTimeout(300);
  await mo.p.fill('#gsQ', '200A'); await mo.p.waitForTimeout(3000);
  const mm = await mo.p.evaluate(() => { const e = document.getElementById('gsAns'); return [!e.classList.contains('hidden'), e.scrollWidth <= e.clientWidth + 1]; });
  ok(mm[0] && mm[1], '8 휴대폰: 답 보임 · 옆으로 안 넘침 ' + JSON.stringify(mm));
  ok(!mo.errs.length, '9 휴대폰 오류 없음 ' + mo.errs.join(' | '));
  // 물량 자료를 못 받으면 같은 검색어로 계속 부르지 않음
  const f = await open(b, { viewport: { width: 1440, height: 900 } }); let calls = 0;
  await f.p.route('**/*', (r) => { const d = r.request().postData() || ''; if (/adm_routeVolumes/.test(d)) { calls++; return r.fulfill({ status: 500, body: 'x' }); } return r.continue(); });
  await f.p.evaluate(() => document.getElementById('gsBtn').click()); await f.p.waitForTimeout(300);
  await f.p.fill('#gsQ', '200A'); await f.p.waitForTimeout(4000);
  const ft = await f.p.$eval('#gsAns', (e) => e.textContent);
  ok(calls <= 2 && /못 불러왔습니다/.test(ft), '10 못 받으면 다시 안 부르고 "못 불러왔습니다" (부른 수 ' + calls + ') ' + ft);
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
