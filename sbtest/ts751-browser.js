// (S751) 노선 화면: 가로 탭을 하나씩 10개 (왼쪽 세로 메뉴 없음) · 안쪽 작은 탭 줄 없음 · 「기사앱에 보이기」 스위치 3개는 설정 › 올인원 설정 › 기사앱 한 곳
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 SEED=./seed-big.js _uisrv.js 로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => { const vis = (e) => !!e && e.getClientRects().length > 0, q = (x) => document.querySelector(x), T = [...document.querySelectorAll('#rtvTabs button')];
    return { tabs: T.filter(vis).map((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').trim()).join('|'), rows: new Set(T.filter(vis).map((x) => Math.round(x.getBoundingClientRect().top))).size, on: T.filter((x) => x.classList.contains('on')).map((x) => x.dataset.rtvk).join(','),
      nav: [...document.querySelectorAll('.nav .g-ops a')].filter(vis).map((a) => a.textContent.trim()).join('|'), routes: vis(q('#view-route .rt-wrap')), price: vis(q('#allPrices')), fee: vis(q('#rtvFee')), perf: vis(q('#rtvPerf')), ln: vis(q('#rtvLn')),
      inner: [...document.querySelectorAll('#view-route .rp-tabs, #view-route .xp-seg, #view-route .rp-on')].filter(vis).length, h: (q('#allPrices h3') || {}).textContent || '', txt: (q('#perfBox') || {}).textContent || '', right: Math.round(q('#rtvTabs').getBoundingClientRect().right), w: innerWidth }; });
  const go = async (k) => { await p.click('#rtvTabs [data-rtvk="' + k + '"]'); await p.waitForTimeout(1300); return st(); };
  let s = await st();
  ok(s.tabs === '노선|단가|물량|협상·수수료|수행률|SLA|허위배송|프레시백|피크|변경이력' && s.rows === 1 && s.on === 'routes', '1 가로 탭 10개 한 줄 (' + s.tabs + ' · ' + s.rows + '줄)');
  ok(s.nav === '노선|업무달력', '2 왼쪽 메뉴는 「노선」 한 줄 (' + s.nav + ')');
  s = await go('price'); ok(s.price && s.on === 'price' && /단가표/.test(s.h) && !s.inner, '3 단가 (' + s.h + ')');
  s = await go('wd'); ok(s.price && s.on === 'wd' && /물량표/.test(s.h) && !s.inner, '4 물량 (' + s.h + ')');
  s = await go('fee'); ok(s.fee && s.on === 'fee', '5 협상·수수료');
  s = await go('perf'); ok(s.perf && s.on === 'perf' && /주간 수행률/.test(s.txt) && !s.inner, '6 수행률 (안쪽 탭 줄 · 기사 앱 스위치 없음)');
  s = await go('sla'); ok(s.perf && s.on === 'sla' && /SLA/.test(s.txt) && !/주간 수행률/.test(s.txt.replace(/주간 수행률 \(등급\)/, '')), '7 SLA');
  s = await go('fk'); ok(s.perf && s.on === 'fk' && /허위배송/.test(s.txt), '8 허위배송');
  s = await go('fb'); ok(s.perf && s.on === 'fb' && !s.inner, '9 프레시백');
  s = await go('pk'); ok(s.perf && s.on === 'pk' && /피크 예상 물량/.test(s.txt) && !/기사 앱에 공유/.test(s.txt), '10 피크 (기사 앱에 공유 스위치 없음)');
  s = await go('ln'); ok(s.ln && s.on === 'ln', '11 변경이력');
  s = await go('wd'); ok(s.on === 'wd' && /물량표/.test(s.h), '12 다른 탭에서 물량으로 바로 (' + s.h + ')');
  s = await go('sla'); s = await go('pk'); s = await go('perf'); ok(s.on === 'perf' && /주간 수행률/.test(s.txt), '13 피크 → 수행률 (' + s.on + ')');
  // 다른 메뉴에 다녀와도 보던 탭 그대로
  await go('sla'); await p.evaluate(() => document.querySelector('.nav a[data-view="memo"]').click()); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('.nav a[data-view="route"]').click()); await p.waitForTimeout(1500); s = await st();
  ok(s.on === 'sla' && s.perf, '14 다른 메뉴에 다녀와도 보던 탭 (' + s.on + ')');
  // 좁은 PC (1280): 넘치지 않음
  await p.setViewportSize({ width: 1280, height: 900 }); await p.waitForTimeout(500); s = await st();
  ok(s.right <= s.w && s.rows <= 2, '15 1280 에서도 화면 밖으로 안 나감 (오른쪽 ' + s.right + ' / ' + s.w + ' · ' + s.rows + '줄)');
  await p.setViewportSize({ width: 1440, height: 900 });
  // 설정 › 올인원 설정 › 기사앱: 기사앱에 보이기 3개
  await p.evaluate(() => document.querySelector('.nav a[data-view="uiset"]').click()); await p.waitForTimeout(1500); await p.click('#cfgTabs [data-cfgt="app"]'); await p.waitForTimeout(3000);
  const sw = () => p.evaluate(() => [...document.querySelectorAll('#cfgRtShow [data-crt]')].map((x) => x.dataset.crt + ':' + (x.classList.contains('on') ? 1 : 0)).join(','));
  const a0 = await sw(); ok(/^perf:[01],fb:[01],pk:[01]$/.test(a0), '16 설정 › 기사앱에 「기사앱에 보이기」 스위치 3개 (' + a0 + ')');
  for (const k of ['perf', 'fb', 'pk']) { await p.click('#cfgRtShow [data-crt="' + k + '"]'); await p.waitForTimeout(1300); }
  const a1 = await sw(); const flip = (x) => x.replace(/[01]/g, (c) => (c === '1' ? '0' : '1')); ok(a1 === flip(a0), '17 누르면 바뀌고 저장됨 (' + a0 + ' → ' + a1 + ')');
  await p.reload(); await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => document.querySelector('.nav a[data-view="uiset"]').click()); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#cfgTabs [data-cfgt="app"]').click()); await p.waitForTimeout(3500);
  const a2 = await sw(); ok(a2 === a1, '18 새로 열어도 저장한 값 (' + a2 + ')');
  for (const k of ['perf', 'fb', 'pk']) { await p.click('#cfgRtShow [data-crt="' + k + '"]'); await p.waitForTimeout(1300); }
  await p.click('#cfgTabs [data-cfgt="fb"]'); await p.waitForTimeout(2000);
  ok(await p.evaluate(() => !document.querySelector('#cfgFb [data-cfbsw]') && document.querySelectorAll('#cfgFb [data-cfb]').length === 4), '19 설정 › 프레시백에는 기준 · 단가만 (카드 스위치 없음)');
  ok(errs.length === 0, '20 화면 오류 없음 ' + errs.slice(0, 3).join(' / '));
  await b.close();
})();
