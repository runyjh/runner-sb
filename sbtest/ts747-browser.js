// S747 화면: 스케줄 표 칸에 연속 일수 배지 (6일 주황 · 7일 이상 빨강 칸) · 복귀 배지 · 점검 줄 「7일 연속 N」 칩
//  준비: ts731-browser 와 같음 (SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 시험 기사 DT731A~C 넣기)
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
  await p.$eval('.nav a[data-view="sched"]', (a) => a.click());
  await p.waitForSelector('td.c.run7', { timeout: 30000 }).catch(() => null);
  await p.waitForTimeout(2500);
  const st = await p.evaluate(() => {
    const rowOf = (td) => td.closest('tr');
    const cC = [...document.querySelectorAll('tr')].find((r) => /연속다/.test(r.textContent));
    const b7 = [...document.querySelectorAll('td.c.run7 .rk-b.r7')].map((x) => x.textContent);
    const b6 = [...document.querySelectorAll('td.c.run6 .rk-b.r6')].map((x) => x.textContent);
    const cB = cC ? [...cC.querySelectorAll('td.c')].map((td) => (td.querySelector('.rk-b') || {}).textContent || '') : [];
    return { n7: b7.length, b7: b7.slice(0, 3), n6: b6.length, b6: b6.slice(0, 3), cB: cB.filter(Boolean), bk: [...document.querySelectorAll('.rk-b.bk')].map((x) => x.title).slice(0, 2),
      chip: (document.querySelector('#sRun7') || {}).textContent || '', title: (document.querySelector('td.c.run7 .rk-b') || {}).title || '' };
  });
  ok(st.n7 > 0 && st.b7.every((t) => /^\d+일$/.test(t)), '1 7일 이상 빨강 칸·배지 ' + st.n7 + ' ' + st.b7.join(','));
  ok(st.n6 > 0 && st.b6.every((t) => t === '6일'), '2 6일 주황 배지 ' + st.n6);
  ok(st.cB.includes('6일') && st.cB.includes('7일'), '3 연속다(11일) 줄에 6일·7일 ' + st.cB.join(','));
  ok(/일째/.test(st.title), '4 배지 설명(마우스 올림) ' + st.title);
  ok(/7일 연속/.test(st.chip) && /\d/.test(st.chip), '5 점검 줄 칩 ' + st.chip);
  ok(st.bk.length > 0, '6 복귀 배지 ' + st.bk.join(' / '));
  await p.$eval('#sRun7', (x) => x.click()); await p.waitForTimeout(800);
  const fl = await p.evaluate(() => { const t = document.querySelector('td.c.run7.flash, td.c.flash'); if (!t) return null; const r = t.getBoundingClientRect(); return { y: r.top, h: innerHeight }; });
  ok(fl && fl.y >= 0 && fl.y < fl.h, '7 칩 누르면 그 칸으로 이동·반짝 ' + JSON.stringify(fl));
  if (process.env.SHOT) {
    await p.evaluate(() => { const t = [...document.querySelectorAll('tr')].find((r) => /연속다/.test(r.textContent)); if (t) t.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: process.env.SHOT });
  }
  ok(!errs.length, '8 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
