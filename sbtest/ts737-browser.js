// S737 🔕 알림 탭의 「✉ 복사」(PC) → 번호 · 문구 복사 + 「오늘 안내」 · 알림 기록 화면 안내 단추 · 대시보드 「휴대폰 알림 점검」 → 명단 🔕 탭
//  준비: SB_URL 사본 _uisrv.js + ts723-server.js (ts737-server.js 는 돌리지 않은 상태)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 });
  await ctx.addInitScript(() => { window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__clip.push(t); return Promise.resolve(); } }, configurable: true }); });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  // 대시보드 줄
  const li = await p.$('li[data-dsgo="drvpf"]');
  ok(!!li, '1 대시보드에 「휴대폰 알림 점검」 줄 ' + (li ? await li.textContent() : ''));
  if (li) await li.click(); else await p.$eval('.nav a[data-view="drivers"]', (a) => a.click());
  await p.waitForSelector('#rows tr[data-id]', { timeout: 30000 }); await p.waitForTimeout(800);
  ok(await p.$eval('#tabs .pf-tab', (x) => x.classList.contains('on')), '2 명단 🔕 알림 탭이 열림');
  const nTag = await p.$$eval('#rows [data-pfgo]', (L) => L.length), nRow = await p.$$eval('#rows tr[data-id]', (L) => L.length);
  ok(nTag === nRow, '3 알림 못 받는 기사만 ' + nRow);
  const btns = await p.$$eval('#rows [data-pfmsg]', (L) => L.map((x) => x.textContent));
  ok(btns.length === nRow && btns.every((t) => t === '✉ 복사'), '4 줄마다 「✉ 복사」 (PC) ' + btns.length);
  const miss = await p.$eval('#rows .pf-miss', (x) => x.dataset.pfgo);
  await p.click('#rows [data-pfmsg="' + miss + '"]'); await p.waitForTimeout(1500);
  const clip = await p.evaluate(() => window.__clip.slice(-1)[0] || '');
  ok(/^010-?\d|^010\d/.test(clip.replace(/-/g, '')) && /도착했는지 확인되지 않고/.test(clip) && /runner-sb\/\s*$/.test(clip), '5 번호 + 미도착 문구 + 앱 주소 복사 ' + JSON.stringify(clip.slice(0, 60)));
  const g = await p.$eval('#rows tr[data-id="' + miss + '"] .pf-g', (x) => x.textContent).catch(() => '');
  ok(g === '오늘 안내', '6 「오늘 안내」 표시 ' + g);
  const off = await p.$eval('#rows .pf-off', (x) => x.dataset.pfgo);
  await p.click('#rows [data-pfmsg="' + off + '"]'); await p.waitForTimeout(1200);
  const clip2 = await p.evaluate(() => window.__clip.slice(-1)[0] || '');
  ok(/알림이 꺼져|실패|아이폰은 기사앱/.test(clip2), '7 빨강 기사 문구 ' + JSON.stringify(clip2.slice(14, 60)));
  await p.click('#tabs .tab[data-f="전체"]'); await p.waitForTimeout(300);
  ok((await p.$$eval('#rows [data-pfmsg]', (L) => L.length)) === 0, '8 다른 탭에서는 안내 단추 없음');
  await p.click('#tabs .pf-tab'); await p.waitForTimeout(300);
  await p.click('#rows [data-pfgo="' + miss + '"]');
  await p.waitForSelector('#alPush[data-d="' + miss + '"] [data-pfmsg]', { timeout: 20000 });
  const at = await p.$eval('#alPush', (x) => ({ b: (x.querySelector('[data-pfmsg]') || {}).textContent, g: (x.querySelector('.pf-g') || {}).textContent }));
  ok(at.b === '✉ 알림 켜기 안내 복사' && at.g === '오늘 안내', '9 알림 기록 화면에도 안내 단추 · 오늘 안내 ' + JSON.stringify(at));
  const c0 = await p.evaluate(() => window.__clip.length);
  await p.click('#alPush [data-pfmsg]'); await p.waitForTimeout(400);
  const armT = await p.$eval('#alPush [data-pfmsg]', (x) => x.textContent), c1 = await p.evaluate(() => window.__clip.length);
  ok(armT === '한 번 더 누르면 다시' && c1 === c0, '11 오늘 이미 안내 → 확인창 없이 「한 번 더」 (복사 안 함) ' + armT);
  await p.click('#alPush [data-pfmsg]'); await p.waitForTimeout(1500);
  ok((await p.evaluate(() => window.__clip.length)) === c0 + 1, '12 한 번 더 누르면 다시 복사 · 기록');
  if (process.env.SHOT) { await p.$eval('.nav a[data-view="drivers"]', (a) => a.click()); await p.waitForTimeout(800); await (await p.$('#view-drivers')).screenshot({ path: process.env.SHOT }); }
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
