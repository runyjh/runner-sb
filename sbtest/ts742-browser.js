// S742 주간 수행률 표 머리글: 주차 옆 날짜 (일~토) — WK50 (12/6~12/12) · 좁은 화면은 날짜가 아래 줄로 (글자 잘림 없음)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 ts721-server.js 를 먼저 실행 (자료: 2026 W43~W50)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +process.env.DSF || 1 });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(1500); await p.$eval('[data-rtv="perf"]', (a) => a.click());
  await p.waitForSelector('#rpCamp', { timeout: 20000 }); await p.waitForTimeout(800);
  await p.selectOption('#rpCamp', '강서1');
  await p.waitForSelector('#rpRows tr', { timeout: 20000 }); await p.waitForTimeout(500);
  const hs = await p.$$eval('.rp-table th.wkh', (L) => L.map((t) => t.textContent));
  ok(hs[0] === 'WK50 (12/6~12/12)', '1 WK50 머리글 「WK50 (12/6~12/12)」 ' + hs[0]);
  ok(hs.length === 8 && hs.every((t) => /^WK\d+ \(\d+\/\d+~\d+\/\d+\)$/.test(t)), '2 8개 주차 모두 날짜 ' + hs.join(' | '));
  ok(hs[1] === 'WK49 (11/29~12/5)', '3 WK49 (11/29~12/5) — 일~토 ' + hs[1]);
  const top = await p.$eval('.xp-sum', (e) => e.textContent);
  ok(top.indexOf('WK50 (12/6~12/12)') === 0, '4 위 요약과 같은 날짜 ' + top);
  const sp = await p.$$eval('.rp-table th.spn', (L) => L.map((t) => t.className));
  ok(sp.length === 5 && (await p.$$eval('.rp-table th.spn-end', (L) => L.length)) === 2, '5 최근 N주 묶음 · 세로선 그대로');
  await p.setViewportSize({ width: 2400, height: 900 }); await p.waitForTimeout(400);
  const one = await p.$eval('.rp-table th.wkh', (t) => { const s = t.querySelector('.wkd'); return Math.abs(s.getBoundingClientRect().top - t.firstChild.parentNode.getBoundingClientRect().top) < 30 && t.getBoundingClientRect().height < 40; });
  ok(one, '6 넓은 화면(2400px): 한 줄');
  if (process.env.SHOT) await (await p.$('.rp-table')).screenshot({ path: process.env.SHOT.replace('.png', '_2400.png') });
  await p.setViewportSize({ width: 1600, height: 900 }); await p.waitForTimeout(400);
  if (process.env.SHOT) await (await p.$('.rp-table')).screenshot({ path: process.env.SHOT });
  for (const w of [1024, 390]) {
    await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(400);
    const r = await p.$$eval('.rp-table th.wkh', (L) => L.map((t) => { const s = t.querySelector('.wkd'), a = t.getBoundingClientRect(), c = s.getBoundingClientRect(); return { clip: t.scrollWidth > t.clientWidth + 1 || c.right > a.right + 1 || c.left < a.left - 1, txt: t.textContent }; }));
    ok(r.length === 8 && r.every((x) => !x.clip && /\(\d+\/\d+~\d+\/\d+\)/.test(x.txt)), '7 폭 ' + w + 'px: 날짜 잘림 없음 ' + JSON.stringify(r.filter((x) => x.clip)));
    if (process.env.SHOT) await (await p.$('.rp-table')).screenshot({ path: process.env.SHOT.replace('.png', '_' + w + '.png') });
  }
  ok(!errs.length, '8 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
