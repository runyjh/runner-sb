// S672 표 열 마우스로 끌어 옮기기 (머리글 끌기 · [☰ 열] 목록 ⠿ 끌기 · 기억) — SB_URL=http://127.0.0.1:8765/sbfake 빌드를 _uisrv.js 로 띄우고 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForFunction(() => { const n = document.querySelector('.nav a[data-view="dash"]'); return n && n.offsetParent; }, null, { timeout: 20000 });
  await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const go = async () => { await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="drivers"]'); const g = a.closest('.ng'); if (!g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }); await p.waitForTimeout(2500); };
  await go();
  const T = '#view-drivers table.tk';
  const heads = () => p.$$eval(T + ' thead th', (L) => L.filter((x) => x.style.display !== 'none').map((x) => x.textContent.replace(/[▲▼]/g, '').trim()));
  const h0 = await heads(); console.log(h0.join(' | '));
  ok(await p.$eval(T + ' thead th:nth-child(3)', (x) => x.draggable), '1 머리글은 끌 수 있음 (PC)');
  const iName = h0.indexOf('이름'), iTel = h0.indexOf('연락처');
  await p.dragAndDrop(T + ' thead th:nth-child(' + (iTel + 1) + ')', T + ' thead th:nth-child(' + (iName + 1) + ')', { targetPosition: { x: 4, y: 10 } });
  await p.waitForTimeout(500);
  const h1 = await heads(); console.log(h1.join(' | '));
  ok(h1.indexOf('연락처') === iName && h1.indexOf('이름') === iName + 1, '2 연락처 머리글을 이름 앞에 놓으면 그 자리로');
  const row1 = await p.$eval(T + ' tbody tr', (r) => [...r.cells].filter((c) => c.style.display !== 'none').map((c) => c.textContent.trim()));
  ok(/^010-/.test(row1[iName]), '3 본문 칸도 같이 옮겨짐 (' + row1[iName] + ')');
  // (S710) [☰ 열] 목록은 없어짐 → 머리글 끌기로만 옮김
  ok(await p.$$eval('#view-drivers .tk-cols, #view-drivers .tk-panel', (L) => L.length) === 0, '4 [☰ 열] 단추 · 목록 없음 (S710)');
  const iCar = h1.indexOf('차량'), iTel2 = h1.indexOf('연락처');
  await p.dragAndDrop(T + ' thead th:nth-child(' + (iCar + 1) + ')', T + ' thead th:nth-child(' + (iTel2 + 1) + ')', { targetPosition: { x: 4, y: 10 } }); await p.waitForTimeout(500);
  const h2 = await heads(); console.log(h2.join(' | '));
  ok(h2.indexOf('차량') === h2.indexOf('연락처') - 1, '5 머리글을 한 번 더 끌어도 순서가 바뀜');
  await p.reload(); await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' }); await go();
  const h3 = await heads();
  ok(h3.join('|') === h2.join('|'), '6 새로고침 뒤에도 순서 기억');
  await p.click(T + ' thead th:nth-child(' + (h3.indexOf('이름') + 1) + ')'); await p.waitForTimeout(400);
  ok(await p.$eval(T + ' thead', (x) => /▲|▼/.test(x.textContent)), '7 머리글 누르기 = 정렬은 그대로');
  ok(!errs.length, '8 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
