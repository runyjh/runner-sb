// S678 휴대폰: 더보기 = PC 와 같은 5묶음 · 짧은 이름 · 설명 글 없음 / 탭 줄바꿈 / 수행률 표 두 줄 / 한 줄 목록 잘림 없음 — SEED=./seed-big.js
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500); // (S772) 첫 화면은 오늘 → 스케줄 탭으로 가서 확인
  ok(!/칸:/.test(await p.$eval('.smb-sum', (x) => x.textContent)), '1 캠프 달력 위 설명 줄 없음');
  await p.tap('#mTab [data-mt="more"]'); await p.waitForTimeout(800);
  const mm = await p.evaluate(() => ({ g: [...document.querySelectorAll('#mMore .mm-g > p')].map((x) => x.textContent), small: document.querySelectorAll('#mMore .mm-card button small').length, b: [...document.querySelectorAll('#mMore [data-mmv]')].map((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()) }));
  ok(mm.g.join(',') === '기사관리,운영관리,정산관리,게시판관리,설정' && mm.small === 0, '2 더보기 = PC 5묶음 · 설명 글 없음 (' + mm.g.join(',') + ')');
  const pcNames = await p.$$eval('.nav a[data-view]', (L) => L.map((a) => { const c = a.cloneNode(true); c.querySelectorAll('em, i').forEach((x) => x.remove()); return c.textContent.trim(); }).concat(['오늘 현황']));
  ok(mm.b.every((t) => pcNames.includes(t)), '3 더보기 이름 = PC 메뉴 이름 (' + mm.b.join(',') + ')');
  await p.evaluate(() => [...document.querySelectorAll('#mMore [data-mmv]')].find((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() === '매입·매출').click()); await p.waitForTimeout(3000);
  ok(await p.$eval('#view-settle h2', (x) => x.textContent.trim().startsWith('매입·매출')), '4 더보기 매입·매출 → 매입·매출 화면');
  await p.tap('#mTab [data-mt="mng"]'); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#mSeg [data-ms="pumasi"]').click()); await p.waitForTimeout(2500);
  ok(await p.$eval('#paTabs', (x) => x.scrollWidth <= x.clientWidth + 2), '5 품앗이 탭이 옆으로 숨지 않고 줄바꿈');
  await p.evaluate(() => document.querySelector('#mSeg [data-ms="issue"]').click()); await p.waitForTimeout(3000);
  const pf = await p.evaluate(() => { const t = document.querySelector('#isPerf .pf'); const tr = t.querySelector('tbody tr'); return { w: t.scrollWidth <= t.clientWidth + 2, two: tr && tr.getBoundingClientRect().height > 40, plan: tr && getComputedStyle(tr.children[3], '::before').content }; });
  ok(pf.w && pf.two && /계획/.test(pf.plan), '6 노선 수행률 = 두 줄 · 오른쪽 잘림 없음 · 「계획」 글자');
  await p.tap('#mTab [data-mt="drivers"]'); await p.waitForTimeout(3000);
  const cut = await p.$$eval('#view-drivers table.tk-ol tbody tr', (L) => L.filter((r) => r.offsetParent).map((r) => [...r.querySelectorAll('td.ol-k, td.ol-v')].filter((td) => td.offsetParent && td.scrollWidth > td.clientWidth + 1).length).reduce((a, x) => a + x, 0));
  ok(cut === 0, '7 기사명단 한 줄 목록 이름·값 잘림 없음 (' + cut + ')');
  const tall = await p.$$eval('#view-drivers table.tk-ol tbody tr', (L) => L.filter((r) => r.offsetParent).map((r) => r.querySelector('td.ol-v')).filter((x) => x && x.offsetParent && x.clientWidth < 60).length);
  ok(tall === 0, '8 긴 이름 줄에서도 값 칸이 너무 좁아지지 않음');
  ok(!errs.length, '9 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
