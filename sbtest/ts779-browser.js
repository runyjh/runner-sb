// S779 화면: 어드민 업로드 테이블 [⬇ 4주 한 번에] — 스케줄이 든 주차마다 파일 한 개씩 · 파일 이름 'N월 M주차_쿠팡업로드_MMDD-MMDD.xlsx'
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 /__eval 로 앞으로 4주 출근 칸 + 쿠팡 벤더명 · 사업자번호를 넣은 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1, acceptDownloads: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  const files = []; let nDl = 0; p.on('download', () => nDl++);
  await p.exposeFunction('__dlName', (n) => files.push(n));
  await p.addInitScript(() => { const c0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__dlName(this.download); return c0.call(this); }; });
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click()); await p.waitForTimeout(4000);
  await p.$eval('#sUpload', (x) => x.click());
  await p.waitForSelector('#upTabs [data-up="w1"]', { timeout: 30000 }); await p.waitForTimeout(500);
  const wk = await p.$$eval('#upTabs button[data-up^="w"]', (L) => L.map((x) => x.dataset.up));
  ok(await p.$('#upXlsxAll') && await p.$eval('#upXlsxAll', (x) => x.offsetWidth > 0), '1 [⬇ 4주 한 번에] 단추 보임 · 주차 탭 ' + wk.join(','));
  if (process.env.SHOT) await (await p.$('#upModal .m-box')).screenshot({ path: process.env.SHOT + '_1_단추.png' });
  await p.$eval('#upXlsxAll', (x) => x.click());
  await p.waitForFunction(() => !document.querySelector('#upXlsxAll').disabled, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  console.log('  받은 파일:', files.join(' | '));
  ok(files.length === wk.length && nDl === wk.length, '2 주차 탭 수만큼 파일 (' + files.length + ' · 실제 받음 ' + nDl + ' / ' + wk.length + ')');
  ok(files.every((f) => /^\d{1,2}월 \d주차_쿠팡업로드_\d{4}-\d{4}\.xlsx$/.test(f)), '3 파일 이름 = N월 M주차_쿠팡업로드_MMDD-MMDD.xlsx');
  ok(new Set(files).size === files.length, '4 파일 이름이 모두 다름');
  const toast = await p.evaluate(() => (document.querySelector('#toast, .toast') || {}).textContent || '');
  ok(/개 파일을 받았습니다/.test(toast), '5 끝나면 안내 한 번 ' + toast.slice(0, 120));
  // 한 주차 [쿠팡 업로드 엑셀]도 같은 이름 규칙
  files.length = 0;
  await p.$eval('#upXlsx', (x) => x.click());
  await p.waitForFunction(() => !document.querySelector('#upXlsx').disabled, null, { timeout: 30000 }); await p.waitForTimeout(1200);
  ok(files.length === 1 && /^\d{1,2}월 \d주차_쿠팡업로드_/.test(files[0]), '6 한 주차 받기도 같은 이름 ' + files.join(','));
  const log = await p.evaluate(() => { document.querySelector('#upTabs [data-up="log"]').click(); return new Promise((r) => setTimeout(() => r(document.querySelectorAll('#upWrap .upd-log .it').length), 800)); });
  ok(log >= wk.length, '7 올린 기록에 주차마다 남음 (' + log + '줄)');
  ok(!errs.length, '8 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
