// S721 주간 수행률 표: 평균 구간 끝 세로선 · 위탁조정(최근 4주 중 3~4등급 3번 이상) 표시 · 요약 칩 · 보기 고르기
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 ts721-server.js 를 먼저 실행 (자료: W43~W50 · 평균 구간 W47~W50)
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
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(1500); await p.$eval('[data-rtv="perf"]', (a) => a.click());
  await p.waitForSelector('#rpCamp', { timeout: 20000 }); await p.waitForTimeout(800);
  await p.selectOption('#rpCamp', '강서1'); // 시험 자료의 캠프 (화면은 마지막에 고른 캠프를 기억함)
  await p.waitForSelector('#rpRows tr', { timeout: 20000 });
  await p.waitForTimeout(500);
  const th = await p.$$eval('.rp-table thead th', (L) => L.map((t) => [t.textContent.replace(/ \(.*\)$/, ''), t.className])); // (S742) 주차 옆 날짜는 빼고 비교
  const endTh = th.filter((x) => /spn-end/.test(x[1])).map((x) => x[0]), spn = th.filter((x) => /\bspn\b/.test(x[1])).map((x) => x[0]);
  ok(endTh.join() === '최근 4주,WK47', '1 세로선은 「최근 4주」 묶음 머리글 · WK47 머리글 오른쪽 ' + endTh.join());
  ok(spn.join() === '최근 4주,WK50,WK49,WK48,WK47', '2 평균 구간 머리글 WK50~WK47 ' + spn.join());
  const bw = await p.$eval('.rp-table th.spn-end', (e) => getComputedStyle(e).borderRightWidth);
  ok(bw === '2px', '3 선 굵기 2px ' + bw);
  const rows = await p.$$eval('#rpRows tr', (L) => L.map((r) => ({ code: r.querySelector('.code').textContent, cls: r.className, adj: (r.querySelector('.rp-adj') || {}).textContent || '', near: !!r.querySelector('.rp-adj.near'), ends: r.querySelectorAll('td.spn-end').length })));
  const by = {}; rows.forEach((r) => { by[r.code] = r; });
  ok(by['101A'] && by['101A'].adj === '위탁조정 3/4' && !by['101A'].near && by['101A'].cls === 'imp', '4 101A 4주 중 3번 → 위탁조정 3/4 · 붉은 줄 ' + JSON.stringify(by['101A']));
  ok(by['102A'] && by['102A'].adj === '주의 2/4' && by['102A'].near, '5 102A 2번 → 주의 2/4 ' + JSON.stringify(by['102A']));
  ok(by['103A'] && !by['103A'].adj, '6 103A 예전(4주 밖)에만 3등급 → 표시 없음');
  ok(rows.every((r) => r.ends === 1), '7 모든 줄에 WK47 칸 세로선 하나');
  const chip = await p.$$eval('.rp-sum span', (L) => L.map((s) => s.textContent));
  ok(chip.includes('위탁조정1') && chip.includes('주의1'), '8 요약 칩 위탁조정 1 · 주의 1 ' + chip.join(' | '));
  await p.selectOption('#rpMode', 'adj'); await p.waitForTimeout(200);
  ok((await p.$$eval('#rpRows tr', (L) => L.map((r) => r.querySelector('.code').textContent))).join() === '101A', '9 보기 「위탁조정 대상만」 → 101A');
  await p.selectOption('#rpMode', 'near'); await p.waitForTimeout(200);
  ok((await p.$$eval('#rpRows tr', (L) => L.map((r) => r.querySelector('.code').textContent))).join() === '101A,102A', '10 보기 「위탁조정 대상 · 주의」 → 101A, 102A');
  await p.selectOption('#rpMode', ''); await p.waitForTimeout(200);
  if (process.env.SHOT) { const el = await p.$('.rp-box .sec:nth-of-type(2)') || await p.$('.rp-box'); await el.screenshot({ path: process.env.SHOT }); }
  ok(!errs.length, '11 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
