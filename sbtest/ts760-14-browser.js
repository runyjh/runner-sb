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
  // (검토 반영) 떠 있는 창 · 여러 줄 칸 · 칸 안에서 잘린 단추 · 업무 마감 보고 칸 제외
  await q.setViewportSize({ width: 360, height: 780 }); await q.waitForTimeout(500);
  await q.evaluate(() => {
    const v = document.querySelector('.view.on');
    const g = document.createElement('div'); g.id = 'fgG'; g.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;padding:0 12px';
    g.innerHTML = '<span id="g1" style="font-size:20px">가</span><span id="g2" style="font-size:20px">나</span><span id="g3" style="font-size:20px;white-space:nowrap">아주 긴 글자가 화면 밖으로 나가는 칸입니다</span><span id="g4" style="font-size:20px">라</span>'
      + '<button type="button" id="gc" style="grid-column:1/3;width:120px;overflow:hidden;white-space:nowrap;font-size:20px;padding:0">칸 안에서 잘리는 단추 글자</button>'
      + '<span class="eo-fit" id="ge" style="grid-column:1/3;white-space:nowrap;font-size:20px">업무 마감 보고 칸은 따로 맡으니 여기서는 건드리지 않습니다 건드리지 않습니다</span>';
    v.appendChild(g);
    const h = document.createElement('div'); h.className = 'ihelp center'; h.id = 'fgP'; h.innerHTML = '<div class="ibox" style="width:260px"><b id="pp" style="white-space:nowrap;font-size:20px;display:inline-block">창 안에서 상자 밖으로 나가는 긴 제목 글자입니다</b></div>'; document.body.appendChild(h);
  });
  await q.waitForTimeout(700);
  const r3 = await q.evaluate(() => { const f = (i) => document.getElementById(i).style.fontSize, R = (i) => Math.round(document.getElementById(i).getBoundingClientRect().right); const c = document.getElementById('gc'); return { g1: f('g1'), g2: f('g2'), g3: f('g3'), g4: f('g4'), g3r: R('g3'), gc: f('gc'), gcCut: c.scrollWidth > c.clientWidth + 1, ge: f('ge'), pp: f('pp'), ppr: R('pp'), box: Math.round(document.querySelector('#fgP .ibox').getBoundingClientRect().right) }; });
  ok(r3.g1 === '20px' && r3.g2 === '20px' && parseFloat(r3.g3) < 20 && r3.g3 === r3.g4 && r3.g3r <= 361, '6 여러 줄 칸은 넘친 줄만 줄임 (윗줄 그대로) ' + JSON.stringify(r3));
  ok(parseFloat(r3.gc) < 20 && parseFloat(r3.gc) >= 12, '7 칸 안에서 잘린 단추도 글씨를 줄임 ' + r3.gc + ' ' + r3.gcCut);
  ok(r3.ge === '20px', '8 업무 마감 보고 칸(.eo-fit)은 건드리지 않음 ' + r3.ge);
  ok(parseFloat(r3.pp) < 20 && r3.ppr <= r3.box + 1, '9 떠 있는 창 안에서 상자 밖으로 나간 글자도 줄임 ' + r3.pp + ' ' + r3.ppr + '/' + r3.box);
  ok(!errs.length, '10 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
