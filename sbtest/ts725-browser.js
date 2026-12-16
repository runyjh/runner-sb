// (S725) 메일 자동 수집 칸을 노선관리 › 수행률 에서 설정 › 올인원 설정 › 🔗 자동 연결 로 옮김
//  사용: SB_OUT=<SB_URL 로 만든 폴더> node sbtest/_uisrv.js 를 켠 뒤 node sbtest/ts725-browser.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1500, height: 950 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  await p.route('https://cdn.jsdelivr.net/**', (r) => r.abort()); await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  // 1 수행률에는 메일 탭이 없음
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(1500);
  await p.$eval('[data-rtv="perf"]', (a) => a.click()); await p.waitForTimeout(1500);
  ok(await p.$$eval('[data-rptab]', (x) => x.length > 0 && !x.some((y) => y.dataset.rptab === 'mail')), '1 수행률 탭에 메일 자동 수집 없음');
  // 2 설정 › 올인원 설정 › 자동 연결 에 바로 보임
  await p.$eval('.nav a[data-view="uiset"]', (a) => a.click()); await p.waitForTimeout(1200);
  await p.click('#cfgTabs [data-cfgt="link"]'); await p.waitForTimeout(2500);
  const s = await p.evaluate(() => ({ h: (document.querySelector('#mlBox h4') || {}).textContent || '', key: !!document.querySelector('#mlBox [data-mlkey]'), seen: !!document.querySelector('#cfgLink [data-lk="seen"]') }));
  ok(/메일 자동 수집/.test(s.h) && /본사 메일/.test(s.h) && s.key && s.seen, '2 설정 › 자동 연결: 메일 자동 수집 칸(키 만들기) + 기사앱 확인 기록 ' + JSON.stringify(s));
  // 3 키 만들기 → 코드에 본사 메일 수집(SEARCH3)
  await p.click('#mlBox [data-mlkey]'); await p.waitForTimeout(2500);
  const code = await p.$eval('#mlCode', (x) => x.value).catch(() => '');
  ok(/SEARCH3 = 'from:coupangls\.com newer_than:30d'/.test(code) && /function collectNotes/.test(code) && await p.$eval('#mlSetup', (x) => x.open), '3 키 만들기 → 설정 방법 펼침 · 코드에 본사 메일 수집');
  // 4 본사 메일 화면의 [수집기 설정 열기] → 설정 › 자동 연결
  await p.$eval('.nav a[data-view="clsmail"]', (a) => a.click()); await p.waitForTimeout(2500);
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(800); // 다른 곳에 갔다가
  await p.$eval('.nav a[data-view="clsmail"]', (a) => a.click()); await p.waitForTimeout(2500);
  const hasBtn = await p.$('#hqSetup');
  if (hasBtn) { await p.click('#hqSetup'); await p.waitForTimeout(2500); }
  const v = await p.evaluate(() => ({ set: !document.querySelector('#view-uiset').classList.contains('hidden'), link: !document.querySelector('#cfgLink').classList.contains('hidden'), box: !!document.querySelector('#mlBox h4') }));
  ok(!!hasBtn && v.set && v.link && v.box, '4 본사 메일 [수집기 설정 열기] → 설정 › 자동 연결 ' + JSON.stringify(v));
  // 6 (S725-2) 설정 방법을 접으면 다시 그려도 접힌 채 · 불러오는 중에는 켜기/끄기 막음
  await p.$eval('#mlSetup', (x) => { x.open = false; }); await p.waitForTimeout(300);
  await p.click('#cfgTabs [data-cfgt="app"]'); await p.waitForTimeout(800); await p.click('#cfgTabs [data-cfgt="link"]'); await p.waitForTimeout(2500);
  const st = await p.evaluate(() => ({ open: document.querySelector('#mlSetup').open, dis: (document.querySelector('[data-mlset]') || {}).disabled }));
  ok(st.open === false && st.dis === false, '6 접은 설정 방법은 접힌 채 · 다 받은 뒤 켜기/끄기 단추 살아 있음 ' + JSON.stringify(st));
  ok(!errs.length, '5 화면 오류 없음 ' + errs.join(' | '));
  await b.close();
})();
