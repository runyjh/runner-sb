// S670 리뉴얼 왼쪽 메뉴 (묶음 5개 아코디언 · 경로) 브라우저 시험: SB_URL=http://127.0.0.1:8765/sbfake 로 만든 빌드를 _uisrv.js 로 띄우고 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForFunction(() => { const n = document.querySelector('.nav a[data-view="dash"]'); return n && n.offsetParent; }, null, { timeout: 20000 });
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.click('.nav a[data-view="dash"]'); await p.waitForTimeout(1500);
  ok(await p.$$eval('.nav .ng.open', (L) => L.length) === 0, '1 오늘 현황이면 묶음은 모두 접힘');
  await p.click('.g-fin .ngh'); await p.waitForTimeout(300);
  ok(await p.$eval('.g-fin', (x) => x.classList.contains('open')) && await p.$$eval('.nav .ng.open', (L) => L.length) === 1, '2 묶음 머리를 누르면 그 묶음만 펼침');
  await p.click('.g-fin a[data-view="settle"]:not([data-st-go])'); await p.waitForTimeout(2500);
  const c1 = await p.$eval('#crumb', (x) => x.textContent);
  ok(/정산관리›정산서/.test(c1.replace(/\s/g, '')) && await p.$eval('#stTitle', (x) => x.textContent) === '정산서', '3 정산서: 경로 + 제목 (' + c1 + ')');
  await p.click('.g-fin a[data-st-go="pnl"]'); await p.waitForTimeout(2500);
  const c2 = await p.$eval('#crumb', (x) => x.textContent);
  ok(/매입·매출/.test(c2) && await p.$eval('#stTitle', (x) => x.textContent) === '매입·매출', '4 매입·매출 메뉴 줄 → 같은 정산 화면의 매입·매출 (' + c2 + ')');
  await p.click('.g-drv .ngh'); await p.waitForTimeout(300);
  ok(await p.$eval('.g-drv', (x) => x.classList.contains('open')) && !(await p.$eval('.g-fin', (x) => x.classList.contains('open'))), '5 다른 묶음을 펼치면 앞 묶음은 접힘');
  await p.click('.g-drv a[data-view="sched"]'); await p.waitForTimeout(3000);
  ok(/기사관리›스케줄/.test((await p.$eval('#crumb', (x) => x.textContent)).replace(/\s/g, '')), '6 스케줄 경로');
  await p.screenshot({ path: '/tmp/pc.png' });
  for (const v of ['drivers', 'route', 'memo', 'payroll', 'taxinv', 'insrep', 'notice', 'board', 'applog', 'cafead', 'acc', 'uiset', 'pumasi', 'issue', 'bib']) {
    await p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); }, v);
    await p.click('.nav a[data-view="' + v + '"]'); await p.waitForTimeout(1200);
    const r = await p.evaluate((v) => ({ on: document.querySelector('.nav a[data-view="' + v + '"]').classList.contains('on'), vis: !document.getElementById('view-' + (v === 'perf' ? 'route' : v)).classList.contains('hidden'), cr: document.getElementById('crumb').textContent }), v);
    ok(r.on && r.vis && r.cr.length > 3, '7 ' + v + ' 열림 · ' + r.cr);
  }
  await p.screenshot({ path: '/tmp/pc2.png' });
  await p.click('.nav a[data-view="dash"]'); await p.waitForTimeout(1200);
  ok(await p.$$eval('.nav .ng.open', (L) => L.length) === 0 && await p.$eval('#crumb', (x) => getComputedStyle(x).display === 'none'), '11 오늘 현황으로 가면 묶음 접힘 · 빈 경로 칸은 안 보임');
  await p.keyboard.press('Control+k'); await p.waitForTimeout(600);
  const gsIn = await p.$('#gsModal input'); if (gsIn) { await gsIn.fill('기사 정보관리'); await p.waitForTimeout(500); }
  const gsTxt = await p.evaluate(() => (document.querySelector('#gsModal .gs-list') || {}).textContent || '');
  ok(/기사명단/.test(gsTxt), '12 찾기: 예전 이름(기사 정보관리)으로도 기사명단이 찾힘');
  await p.keyboard.press('Escape');
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(600);
  const nw = await p.evaluate(() => ({ ngh: [...document.querySelectorAll('.ngh')].every((x) => getComputedStyle(x).display === 'none'), links: [...document.querySelectorAll('.nav a[data-view]')].filter((a) => a.offsetParent && !a.classList.contains('hidden')).length, pad: getComputedStyle(document.querySelector('.side')).paddingTop }));
  ok(nw.ngh && nw.links >= 19 && nw.pad === '10px', '13 좁은 창(800px): 예전처럼 메뉴 가로 한 줄 · 묶음 머리 없음 ' + JSON.stringify(nw));
  await p.screenshot({ path: '/tmp/narrow.png' });
  // (S671) 모든 화면 같은 모양: 밑줄 탭 · 설명 상자 숨김 · 정산 위 탭 줄은 왼쪽 메뉴로
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(400);
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="drivers"]'); const g = a.closest('.ng'); if (!g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }); await p.waitForTimeout(1500);
  const lk = await p.evaluate(() => { const t = document.querySelector('#tabs .tab.on'); const cs = t && getComputedStyle(t); return { sh: cs && cs.boxShadow, br: cs && cs.borderTopWidth, help: [...document.querySelectorAll('.pg-help')].every((x) => getComputedStyle(x).display === 'none'), fin: getComputedStyle(document.getElementById('stFinSw')).display }; });
  ok(/inset/.test(lk.sh || '') && lk.br === '0px' && lk.help && lk.fin === 'none', '14 밑줄 탭 · 사용법 상자 숨김 · 정산 위 탭 줄 숨김 ' + JSON.stringify(lk));
  // 휴대폰 화면
  const m = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  m.on('pageerror', (e) => errs.push('m ' + e.message)); m.on('dialog', (d) => d.dismiss());
  await m.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await m.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await m.fill('#sbEm', 'me@x'); await m.fill('#sbPw', 'pw'); await m.click('#sbBox button.pri');
  await m.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await m.fill('#lgId', 'boss'); await m.fill('#lgPw', 'anything1'); await m.click('#lgBtn');
  await m.waitForSelector('#mTab', { state: 'visible', timeout: 20000 }); await m.waitForTimeout(2500);
  ok(await m.$eval('#crumb', (x) => getComputedStyle(x).display === 'none') && await m.$$eval('.ngh', (L) => L.every((x) => getComputedStyle(x).display === 'none')), '8 휴대폰: 경로·묶음 머리 안 보임 (아래 탭 그대로)');
  await m.click('#mTab [data-mt="more"]'); await m.waitForTimeout(600); await m.click('#mMore [data-mmv="settle"]'); await m.waitForTimeout(2500);
  ok(!(await m.$eval('#view-settle', (x) => x.classList.contains('hidden'))), '9 휴대폰 더보기 → 정산 열림');
  await m.screenshot({ path: '/tmp/m.png' });
  ok(!errs.length, '10 화면 오류 없음 ' + errs.slice(0, 3).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
