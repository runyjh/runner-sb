// S676 휴대폰: 첫 화면 = 캠프 스케줄 달력 · 기사앱 내 캠프에 있던 ✅ · 연락처 · 노선 정보 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500); // (S772) 첫 화면은 오늘 → 스케줄 탭으로 가서 확인
  const f = await p.evaluate(() => ({ first: (document.querySelector('#mTab button.on') || {}).textContent, mode: [...document.querySelectorAll('#smbMode button.on')].map((b) => b.dataset.smb).join(), camp: document.querySelector('#smbCamp') && document.querySelector('#smbCamp').selectedOptions[0].textContent, h2: document.querySelector('#view-sched h2').firstChild.nodeValue }));
  ok(/스케줄/.test(f.first) && f.mode === 'camp' && /관리자·운영자·대표/.test(f.camp), '1 첫 화면 = 스케줄 탭 · 캠프 달력 · (S873) 관리자 계정 = 관리자·운영자·대표 묶음 ' + JSON.stringify(f));
  ok(f.h2.trim() === '스케줄', '2 제목은 PC와 같은 「스케줄」');
  const tabs = await p.$$eval('#mTab button', (L) => L.map((x) => x.lastChild.textContent.trim()));
  ok(tabs.join(',') === '오늘,스케줄,기사,확인,더보기', '3 아래 탭 ' + tabs.join(','));
  let hit = null; for (const c of await p.$$eval('#smbCamp option', (L) => L.map((o) => o.value))) { await p.selectOption('#smbCamp', c); await p.waitForTimeout(1200); hit = await p.evaluate(() => { const x = [...document.querySelectorAll('.smb-c')].find((e) => /✅/.test(e.textContent)); return x && x.dataset.smbd; }); if (hit) break; }
  ok(!!hit, '4 품앗이 배차 확정 날 ✅ (' + hit + ')');
  await p.evaluate((d) => document.querySelector('.smb-c[data-smbd="' + d + '"]').click(), hit); await p.waitForTimeout(1500);
  const ct = await p.evaluate(() => { const d = document.querySelector('[data-smbct]'); return { n: d ? d.querySelectorAll('.smb-ct').length : 0, tel: d ? d.querySelectorAll('a.tel[href^="tel:"]').length : 0, open: d && d.open }; });
  ok(ct.n > 0 && ct.tel === ct.n && !ct.open, '5 연락처 접힌 채로 · ' + ct.n + '명 · 전화 링크');
  await p.evaluate(() => { const s = document.querySelector('#smbCamp'); s.value = [...s.options].find((o) => o.textContent === '군포1').value; document.querySelector('#smbCamp').dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const d = document.querySelector('#smbRi'); d.open = true; }); await p.waitForTimeout(2500);
  const n1 = await p.$$eval('#smbRi .smb-note', (L) => L.length);
  ok(n1 === 4, '6 노선 정보 펼치면 기사 글 (' + n1 + ')');
  await p.evaluate(() => [...document.querySelectorAll('#smbRi [data-smbrif]')].find((b) => b.textContent === '200A').click()); await p.waitForTimeout(500);
  const n2 = await p.$$eval('#smbRi .smb-note', (L) => L.length);
  await p.evaluate(() => [...document.querySelectorAll('#smbRi [data-smbrif]')].find((b) => b.textContent === '캠프 전체').click()); await p.waitForTimeout(500);
  const n3 = await p.$$eval('#smbRi .smb-note', (L) => L.length);
  ok(n2 === 2 && n3 === 1, '7 노선 칩으로 거르기 (200A ' + n2 + ' · 캠프 전체 ' + n3 + ')');
  await p.evaluate(() => document.querySelector('.smb-c[data-smbd]:not(.blank)').click()); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => document.querySelector('#smbRi').open), '8 날짜를 바꿔도 펼친 상태 유지');
  ok(!errs.length, '9 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
