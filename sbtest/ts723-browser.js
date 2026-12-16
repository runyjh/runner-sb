// S723 기사 명단 「🔕 알림」: 상태 태그 칸의 빨강/주황 태그 · 탭 줄 끝 「🔕 알림 N」 모아 보기 · 태그 누르면 앱확인 › 기사별 보기 › 🔔 휴대폰 알림 기록
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 ts723-server.js 를 먼저 실행 (자료: 시험 기사 7명 중 3명 + 기기 없는 예시 기사)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="drivers"]', (a) => a.click());
  await p.waitForSelector('#rows tr[data-id]', { timeout: 30000 }); await p.waitForTimeout(800);
  const tags = await p.$$eval('#rows [data-pfgo]', (L) => L.map((x) => ({ id: x.dataset.pfgo, t: x.textContent, c: x.className, tip: x.title })));
  ok(tags.length >= 3, '1 태그 (시험 자료 3개 + 기기 없는 예시 기사들) ' + tags.length);
  ok(tags.some((x) => /pf-off/.test(x.c) && x.t === '🔕 알림 못 받음' && /실패/.test(x.tip)) && tags.some((x) => /pf-off/.test(x.c) && /기기/.test(x.tip)), '2 빨강 「알림 못 받음」 (기기 없음 · 연속 실패)');
  ok(tags.filter((x) => /pf-miss/.test(x.c) && x.t === '🔕 알림 미도착').length === 1, '3 주황 「알림 미도착」 1개');
  ok(tags.every((x) => x.tip), '4 마우스를 올리면 이유');
  const tab = await p.$eval('#tabs .pf-tab', (x) => x.textContent).catch(() => '');
  ok(tab === '🔕 알림' + tags.length, '5 탭 줄 끝 「🔕 알림 N」 ' + tab);
  await p.click('#tabs .pf-tab'); await p.waitForTimeout(300);
  const vis = await p.$$eval('#rows tr[data-id]', (L) => L.length);
  ok(vis === tags.length, '6 누르면 그 기사만 ' + vis);
  if (process.env.SHOT) await (await p.$('#view-drivers')).screenshot({ path: process.env.SHOT });
  const id = tags[0].id;
  await p.click('#rows [data-pfgo="' + id + '"]');
  await p.waitForSelector('#alPush[data-d="' + id + '"]', { timeout: 20000 });
  await p.waitForTimeout(1500);
  const st = await p.evaluate(() => ({ view: !document.getElementById('view-applog').classList.contains('hidden'), drawer: !document.getElementById('drawer').classList.contains('hidden'), tab: (document.querySelector('#alTabs .on') || {}).textContent, txt: document.getElementById('alPush').textContent.slice(0, 40), top: document.getElementById('alPush').getBoundingClientRect().top }));
  ok(st.view && !st.drawer, '7 앱확인 화면으로 (기사 창은 안 열림) ' + JSON.stringify(st));
  ok(/기사별/.test(st.tab || ''), '8 기사별 보기 탭 ' + st.tab);
  ok(/휴대폰 알림 기록/.test(st.txt) && st.top < 400, '9 🔔 휴대폰 알림 기록이 화면 위쪽에 ' + st.top);
  ok(!errs.length, '10 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
