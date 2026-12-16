// (S760-14) 화면 맞춤 지킴이(fgRun): 어떤 칸이 화면 오른쪽 밖으로 나가면 글씨를 줄여 들어오게 · 가로 스크롤 칸은 그대로 · 화면 폭이 바뀌면 되돌린 뒤 다시
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄움 (로그인 화면만 씀)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const q = await (await b.newContext({ viewport: { width: 360, height: 780 } })).newPage(); const errs = []; q.on('pageerror', (e) => errs.push(e.message));
  await q.goto('http://127.0.0.1:8765/runner-sb/index.html'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  const base = await q.evaluate(() => [...document.querySelectorAll('.view.on *')].filter((e) => e.style.fontSize && e.dataset.fg != null).length);
  ok(base === 0 && (await q.evaluate(() => document.documentElement.scrollWidth <= 360)), '1 보통 화면은 아무것도 안 건드림');
  await q.evaluate(() => { const v = document.querySelector('.view.on'); const d = document.createElement('div'); d.id = 'fgT'; d.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px'; d.innerHTML = '<button type="button" id="fgA" style="white-space:nowrap;font-size:22px">다른 아이디로 협업했어요</button><button type="button" id="fgB" style="white-space:nowrap;font-size:22px">캠프에 물량조율 요청했어요</button><div id="fgS" style="grid-column:1/3;overflow-x:auto"><span id="fgSi" style="white-space:nowrap;font-size:20px;display:inline-block">옆으로 미는 칸은 그대로 둡니다 옆으로 미는 칸은 그대로 둡니다 옆으로 미는 칸</span></div>'; v.appendChild(d); });
  await q.waitForTimeout(700);
  const r = await q.evaluate(() => ({ sw: document.documentElement.scrollWidth, a: document.getElementById('fgA').style.fontSize, b: document.getElementById('fgB').style.fontSize, br: Math.round(document.getElementById('fgB').getBoundingClientRect().right), s: document.getElementById('fgSi').style.fontSize }));
  ok(r.br <= 361 && parseFloat(r.b) < 22 && parseFloat(r.b) >= 13.2 && r.a === r.b, '2 밖으로 나간 단추는 글씨를 줄여 화면 안으로 (가장 작게 원래의 60%) ' + JSON.stringify(r));
  ok(r.s === '20px', '3 가로 스크롤 칸 안은 그대로 ' + r.s);
  await q.setViewportSize({ width: 800, height: 780 }); await q.waitForTimeout(700);
  const r2 = await q.evaluate(() => [document.getElementById('fgA').style.fontSize, document.getElementById('fgB').style.fontSize]);
  ok(r2[0] === '22px' && r2[1] === '22px', '4 화면이 넓어지면 원래 크기로 ' + JSON.stringify(r2));
  ok(!errs.length, '5 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
