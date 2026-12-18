// (S813) 설정 › 저장 공간 화면 + 홈 경고 — SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄운 뒤 실행 · SHOTS=폴더 면 화면 저장
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
// 시험 서버에는 파일 저장소 기능이 없음 → 용량 값을 기억 칸에 미리 넣어 둠 (서버 함수가 읽은 것처럼)
const seed = (dbGB) => evq(`var G = 1073741824; cache_().put('sbUsage', JSON.stringify({ at: nowText_(), db: Math.round(${dbGB} * G), bak: Math.round(0.137 * G), trash: 224982, new30: 81696164,
  tabs: [{ n: 'sb_rows', b: 57819136 }, { n: 'sb_code', b: 18046976 }, { n: 'sb_gone', b: 11755520 }, { n: 'sb_perf', b: 5529600 }],
  bk: [{ k: 'files', n: 667, b: 624887126 }, { k: 'cafeimg', n: 16, b: 3786362 }], file: 624887126 + 3786362 }), 1800); JSON.stringify({ ok: true });`);
(async () => {
  const shots = process.env.SHOTS || '';
  await seed(0.24);
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e1 = []; p.on('pageerror', (e) => e1.push(e.message));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  ok(await p.$eval('#dsSbWarn', (e) => e.classList.contains('hidden')), '1 용량 여유 → 홈 경고 없음');
  await p.evaluate(() => document.querySelector('.nav a[data-view="uiset"]').click()); await p.waitForTimeout(800); await p.click('#cfgTabs [data-cfgt="sb"]');
  await p.waitForSelector('#csbKeep', { timeout: 20000 });
  const t = (await p.textContent('#cfgSb')).replace(/\s+/g, ' ');
  ok(/데이터베이스/.test(t) && /3\.[0-9]%/.test(t) && /8GB 포함/.test(t), '2 DB 막대 · % · 한도: ' + t.slice(0, 90));
  ok(/파일 저장소/.test(t) && /0\.[56]%/.test(t) && /100GB 포함/.test(t) && /첨부 · 사진 파일/.test(t) && /667개/.test(t), '3 파일 저장소 막대 · 버킷');
  ok(/자동 백업/.test(t) && /업무 표/.test(t) && /최근 30일/.test(t), '4 무엇이 차지하는지');
  ok((await p.$eval('#csbKeep', (e) => e.value)) === '3' && (await p.$$eval('#csbKeep option', (o) => o.map((x) => x.value).join(','))) === '3,6,12,0', '5 보관 기간 기본 3개월 · 고를 것 3 · 6 · 12 · 계속');
  if (shots) await p.screenshot({ path: shots + '/S813_1_설정_저장공간.png' });
  p.on('dialog', (d) => d.accept()); await p.selectOption('#csbKeep', '6'); await p.click('#csbSave'); await p.waitForTimeout(2500);
  const k = await evq('JSON.stringify({ k: sbuKeepMonths_() })');
  ok(k.k === 6, '6 [저장] → 6개월 저장');
  await p.selectOption('#csbKeep', '3'); await p.click('#csbSave'); await p.waitForTimeout(2500);
  // 홈 경고: 75% 로 바꾸고 새로 접속
  await seed(6);
  const p2 = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  p2.on('pageerror', (e) => e1.push(e.message));
  await p2.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p2.waitForSelector('#sbEm', { state: 'visible' }); await p2.fill('#sbEm', 'me@x'); await p2.fill('#sbPw', 'pw'); await p2.click('#sbBox button.pri');
  await p2.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p2.fill('#lgId', 'boss'); await p2.fill('#lgPw', 'anything1'); await p2.click('#lgBtn');
  await p2.waitForTimeout(5000); await p2.addStyleTag({ content: '#instPop{display:none!important}' });
  await p2.evaluate(() => document.querySelector('.nav a[data-view="dash"]').click()); await p2.waitForTimeout(2000);
  const w = await p2.$eval('#dsSbWarn', (e) => (e.classList.contains('hidden') ? '' : e.textContent));
  ok(/데이터베이스 80%/.test(w), '7 80% → 홈 경고: ' + w.slice(0, 60));
  if (shots) await p2.screenshot({ path: shots + '/S813_2_홈_경고.png' });
  await p2.click('#dsSbWarn'); await p2.waitForSelector('#csbKeep', { timeout: 20000 });
  ok(/용량이 80% 찼습니다/.test(await p2.textContent('#cfgSb')), '8 경고 누르면 설정 › 저장 공간 (위에 노란 안내)');
  if (shots) await p2.screenshot({ path: shots + '/S813_3_설정_경고.png' });
  ok(!e1.length, '9 화면 오류 없음 ' + e1.join(' | ').slice(0, 200));
  await seed(0.24);
  await b.close();
})();
