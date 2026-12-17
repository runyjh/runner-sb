// (S781) 스케줄 표 칸: 같은 아이디 6일째 주황 표시는 없고 7일 연속(빨강)만 — SEED=./seed-big.js 로 _uisrv.js 를 띄우고 실행
//  seed-big 에 7일 넘는 연속이 있음 → 「7일」 칸의 바로 앞 칸이 6일째 칸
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
  const st = await p.evaluate(() => {
    const q = (sel) => [...document.querySelectorAll(sel)];
    // 「7일」 칸의 바로 앞 칸(같은 줄 · 6일째였던 칸): 글자는 있고 배지 · 색은 없어야 함
    const prev = q('#sGrid .rk-b.r7').filter((x) => x.textContent === '7일').map((x) => { const td = x.closest('td'), r = td.dataset.r, c = +td.dataset.c; return document.querySelector('#sGrid td.c[data-r="' + r + '"][data-c="' + (c - 1) + '"]'); }).filter(Boolean);
    return { r6: q('#sGrid .rk-b.r6').length, run6: q('#sGrid td.run6').length, r7: q('#sGrid .rk-b.r7').length, run7: q('#sGrid td.run7').length, t7: q('#sGrid .rk-b.r7').map((x) => x.textContent),
      prevN: prev.length, prevTxt: prev.filter((td) => (td.textContent || '').trim()).length, prevBadge: prev.filter((td) => td.querySelector('.rk-b.r6, .rk-b.r7') || td.classList.contains('run6') || td.classList.contains('run7')).length,
      chip: (document.querySelector('#sRun7') || {}).textContent || '', title: (document.querySelector('#sGrid .rk-b.r7') || {}).title || '' };
  });
  console.log(JSON.stringify(Object.assign({}, st, { t7: st.t7.slice(0, 6) })));
  ok(st.r6 === 0 && st.run6 === 0, '6일째 주황 표시 · 칸 색 없음');
  ok(st.r7 > 0 && st.r7 === st.run7 && st.t7.every((t) => /^\d+일$/.test(t) && parseInt(t, 10) >= 7), '7일 이상 빨강 표시는 그대로 ' + st.r7 + '칸 (모두 7일 이상)');
  ok(st.prevN > 0 && st.prevTxt > 0 && st.prevBadge === 0, '「7일」 바로 앞 칸(6일째)에는 표시 없음: 앞 칸 ' + st.prevN + ' · 글자 있는 칸 ' + st.prevTxt + ' · 표시 ' + st.prevBadge);
  ok(/7일 연속/.test(st.chip), '점검 줄 「7일 연속」 칩 그대로: ' + st.chip.trim());
  ok(/일째/.test(st.title) && /쿠팡 업로드 안 됨/.test(st.title), '빨강 표시 설명 그대로');
  ok(errs.length === 0, '화면 오류 없음 ' + errs.join(' | '));
  await b.close();
  console.log(bad ? 'FAIL ' + bad + ' / ' + n : 'ALL OK ' + n); process.exit(bad ? 1 : 0);
})();
