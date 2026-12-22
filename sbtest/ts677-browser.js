// S677 휴대폰 한 달 달력: 기사앱처럼 예정 칸(점선) · 예정 N일 · 칸마다 물량 · ✅ — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector('#mTab [data-mt="mng"]').click()); await p.waitForTimeout(1500); // (S772 뒤) 첫 화면은 오늘 → 스케줄 탭
  await p.evaluate(() => document.querySelector('#smbMode [data-smb="drv"]').click()); await p.waitForTimeout(2500);
  const opts = await p.$$eval('#smbDrv option', (L) => L.map((o) => o.value));
  let hit = null, pm = null;
  for (const o of opts) { await p.selectOption('#smbDrv', o); await p.waitForTimeout(500); const r = await p.evaluate(() => ({ pl: document.querySelectorAll('.smb-c .v.pl').length, ok: [...document.querySelectorAll('.smb-c')].some((x) => /✅/.test(x.textContent)) })); if (r.pl && !hit) hit = o; if (r.ok && !pm) pm = o; if (hit && pm) break; }
  ok(!!hit, '1 빈 칸이 있는 기사: 예정 칸이 점선으로');
  await p.selectOption('#smbDrv', hit); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const today = document.querySelector('.smb-c.td'); const past = [...document.querySelectorAll('.smb-c.past .v.pl')].length; return { sum: document.querySelector('.smb-sum').textContent, n: document.querySelectorAll('.smb-c .v.pl').length, past, txt: [...document.querySelectorAll('.smb-c .v.pl')].map((x) => x.textContent) }; });
  ok(new RegExp('예정 ' + r.n + '일').test(r.sum), '2 요약에 예정 ' + r.n + '일 (' + r.sum + ')');
  ok(r.past === 0, '3 지난 날에는 예정 없음');
  ok(r.txt.includes('휴무') && r.txt.every((t) => t && t.length <= 6), '4 고정휴무 요일 = 휴무 · 글자 짧게 (' + [...new Set(r.txt)].join(',') + ')');
  ok(await p.$$eval('.smb-c em.vq', (L) => L.length) > 10, '5 칸마다 물량 N개');
  ok(!!pm, '6 품앗이 배차 확정 날 ✅');
  await p.evaluate(() => { const c = document.querySelector('.smb-c .v.pl'); c.closest('.smb-c').click(); }); await p.waitForTimeout(1200);
  ok(!!await p.$('.smb-card'), '7 예정 칸을 눌러도 그날 카드');
  ok(!errs.length, '8 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
