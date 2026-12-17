// (S781 · S783) 스케줄 표 칸: 6일째 주황 표시 없음 · 빨강 = 같은 아이디 일~토 한 주 7일째 「주7일」 · 사람 기준 「연속 N일」은 파란 알림 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
//  seed-big 에 한 주 내내 근무 · 긴 연속 근무가 있음
const { chromium } = require('playwright');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? 'OK   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('#sGrid td.c', { timeout: 30000 }); await p.waitForTimeout(4000);
  await p.waitForSelector('#sWk7', { timeout: 30000 }).catch(() => null); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => {
    const q = (sel) => [...document.querySelectorAll(sel)];
    const dts = [...document.querySelectorAll('#sGrid th.dc')].map((th) => th.textContent);
    // (S783) 빨강 = 같은 아이디 일~토 한 주 7일째 칸 → 그 칸은 토요일 열 · 바로 앞 칸(금요일 · 6일째)에는 표시 없음
    const reds = q('#sGrid .rk-b.r7').map((x) => { const td = x.closest('td'), c = +td.dataset.c; const th = document.querySelector('#sGrid th.dc[data-col="' + c + '"]'); const pv = document.querySelector('#sGrid td.c[data-r="' + td.dataset.r + '"][data-c="' + (c - 1) + '"]'); return { t: x.textContent, col: th ? th.textContent : '', pvTxt: pv ? (pv.textContent || '').trim() : null, pvBadge: pv ? !!pv.querySelector('.rk-b.r6, .rk-b.r7') || pv.classList.contains('run7') || pv.classList.contains('run6') : null, title: x.title }; });
    const wk = q('#sGrid td.c .wk-b').map((x) => ({ t: x.textContent, title: x.title, bg: getComputedStyle(x).backgroundColor }));
    return { r6: q('#sGrid .rk-b.r6').length, run6: q('#sGrid td.run6').length, run7: q('#sGrid td.run7').length, reds: reds, wk: wk,
      chip: (document.querySelector('#sRun7') || {}).textContent || '', wchip: (document.querySelector('#sWk7') || {}).textContent || '', wcls: (document.querySelector('#sWk7') || {}).className || '',
      tg: q('#sGrid th.dc .tg-wk').map((x) => x.textContent).slice(0, 3) };
  });
  console.log(JSON.stringify({ reds: st.reds.slice(0, 3), wk: st.wk.slice(0, 3), n: [st.reds.length, st.wk.length], chip: st.chip, wchip: st.wchip, tg: st.tg }));
  ok(st.r6 === 0 && st.run6 === 0, '6일째 주황 표시 · 칸 색 없음');
  ok(st.reds.length > 0 && st.reds.length === st.run7 && st.reds.every((x) => x.t === '주7일'), '빨강 = 「주7일」 ' + st.reds.length + '칸');
  ok(st.reds.every((x) => /토/.test(x.col)), '빨강 칸은 모두 토요일 열 (일~토 7일째) ' + st.reds.map((x) => x.col.replace(/\s+/g, ' ').slice(0, 8)).slice(0, 3).join(' | '));
  ok(st.reds.every((x) => x.pvTxt && x.pvBadge === false), '바로 앞 칸(금요일 · 6일째)에는 표시 없음');
  ok(st.reds.every((x) => /일~토 한 주 7일째/.test(x.title) && /쿠팡 업로드 안 됨/.test(x.title)), '빨강 표시 설명');
  ok(/아이디 주 7일/.test(st.chip) && /\d/.test(st.chip), '점검 줄 칩 「아이디 주 7일 N」: ' + st.chip.trim());
  ok(/연속 근무 7일\+/.test(st.wchip) && !/\bred\b/.test(st.wcls), '사람 기준 칩 「연속 근무 7일+ N」 (빨강 아님): ' + st.wchip.trim());
  ok(st.wk.length > 0 && st.wk.every((x) => /^연속 \d+일$/.test(x.t) && parseInt(x.t.slice(3), 10) >= 7), '칸의 연속 표시는 「연속 N일」 (7일째부터) ' + st.wk.length + '칸 · ' + st.wk.slice(0, 4).map((x) => x.t).join(','));
  ok(st.wk.every((x) => /연속 근무/.test(x.title) && !/rgb\(185, 28, 28\)|rgb\(220, 38, 38\)/.test(x.bg)), '연속 표시는 빨강이 아님 · 설명에 기간');
  ok(st.tg.length > 0 && st.tg.every((t) => /^연속7일\+ \d+$/.test(t)), '날짜 머리 「연속7일+ N」 ' + st.tg.join(','));
  ok(errs.length === 0, '화면 오류 없음 ' + errs.join(' | '));
  await b.close();
  console.log(bad ? 'FAIL ' + bad + ' / ' + n : 'ALL OK ' + n); process.exit(bad ? 1 : 0);
})();
