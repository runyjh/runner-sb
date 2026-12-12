// S680 PC 근무표 새 모양: 버튼은 제목 오른쪽 · ◀ 기간 ▶ 오늘 · 날짜 머리 출근 N · 흰 칸 — 좁은 화면은 그대로 · SEED=./seed-big.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="sched"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(4000);
  const s = () => p.evaluate(() => ({ head: !!document.querySelector('#view-sched .head .tools #sUpload'), prev: document.querySelector('#sPrev').textContent, today: document.querySelector('#sToday').textContent, title: document.querySelector('#sTitle').textContent,
    h: (document.querySelector('#sGrid th.dc small') || {}).textContent || '', bg: getComputedStyle(document.querySelector('#sGrid td.c.k-work') || document.body).backgroundColor, ph: document.querySelector('#sQ').placeholder }));
  let x = await s();
  ok(x.head, '1 업로드 · Commit · 새로고침 · 더 보기 = 제목 오른쪽');
  ok(x.prev === '◀' && x.today === '오늘' && /^\d+\.\d+ – \d+\.\d+$/.test(x.title), '2 ◀ 기간 ▶ 오늘 ' + JSON.stringify([x.prev, x.today, x.title]));
  ok(/^출근 \d+/.test(x.h), '3 날짜 머리 출근 N ' + x.h);
  ok(x.bg === 'rgb(255, 255, 255)', '4 출근 칸 흰 바탕 ' + x.bg);
  const t0 = x.title; await p.click('#sNext'); await p.waitForTimeout(3000); x = await s();
  ok(x.title !== t0 && /–/.test(x.title), '5 ▶ 누르면 기간이 바뀜 ' + t0 + ' → ' + x.title);
  await p.click('#sMode button[data-mode="month"]'); await p.waitForTimeout(3500); x = await s();
  ok(/월/.test(x.title) && x.prev === '◀', '6 한 달: 제목 = 달 ' + x.title);
  await p.click('#sUpload'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !!document.querySelector('.modal:not(.hidden), .modal.open, [id^="up"][class*="modal"]:not(.hidden)')), '7 옮긴 버튼도 그대로 동작 (업로드 창)');
  await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden')));
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(2500); x = await s();
  ok(!x.head && /이전/.test(x.prev) && /^\d+주차$/.test(x.h) && /여러 개/.test(x.ph), '8 좁은 화면은 원래 자리 · 글자 ' + JSON.stringify([x.head, x.prev, x.h, x.ph]));
  ok(!errs.length, '9 오류 없음 ' + errs.slice(0, 2).join('|')); await b.close(); })();
