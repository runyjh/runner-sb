// S673 2단 검색 막대 (PC): 화면 검색칸을 표 막대 맨 앞으로 옮김 · 결과 N줄 · 초기화 — SB_URL=http://127.0.0.1:8765/sbfake 빌드를 _uisrv.js 로 띄우고 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog', d=>d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const go = async (v) => { await p.evaluate((v)=>{const a=document.querySelector('.nav a[data-view="'+v+'"]');const g=a.closest('.ng'); if(g&&!g.classList.contains('open')) g.querySelector('.ngh').click(); a.click();}, v); await p.waitForTimeout(2500); };
  await go('drivers');
  ok(await p.$eval('#q', (x) => !!x.closest('.tkbar')), '1 기사명단 검색칸이 표 위 막대 맨 앞으로');
  const n0 = await p.$$eval('#view-drivers table.tk tbody tr', (L) => L.filter((r) => r.style.display !== 'none' && r.offsetParent).length);
  await p.fill('#q', '기사1'); await p.waitForTimeout(1200);
  const n1 = await p.$$eval('#view-drivers table.tk tbody tr', (L) => L.filter((r) => r.style.display !== 'none' && r.offsetParent).length);
  ok(n1 < n0 && n1 >= 1, '2 옮긴 검색칸으로 검색 그대로 (' + n0 + '→' + n1 + ')');
  
  await p.click('#view-drivers .tk-rs'); await p.waitForTimeout(1200);
  const n2 = await p.$$eval('#view-drivers table.tk tbody tr', (L) => L.filter((r) => r.style.display !== 'none' && r.offsetParent).length);
  ok(n2 === n0 && await p.$eval('#q', (x) => x.value === ''), '3 초기화 → 검색칸 비우고 전체 (' + n2 + ')');
  for (const v of ['issue','pumasi','bib','taxinv','acc','notice','applog','route']) { await go(v);  }
  await p.evaluate(() => { document.querySelector('.g-drv a[data-view="drivers"]').click(); }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('#reloadBtn').click()); await p.waitForTimeout(2500);
  ok(await p.$eval('#view-drivers .tkbar', (b) => [...b.querySelectorAll('input')].filter((x) => x.offsetParent).length) === 1, '5 다시 불러와도 검색칸 하나');
  const n = await (await b.newContext({ viewport: { width: 800, height: 900 } })).newPage();
  await n.goto('http://127.0.0.1:8765/runner-sb/admin/'); await n.waitForSelector('#sbEm', { state: 'visible' }); await n.fill('#sbEm', 'me@x'); await n.fill('#sbPw', 'pw'); await n.click('#sbBox button.pri');
  await n.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await n.fill('#lgId', 'boss'); await n.fill('#lgPw', 'anything1'); await n.click('#lgBtn'); await n.waitForTimeout(4000);
  await n.evaluate(() => document.querySelector('.nav a[data-view="drivers"]').click()); await n.waitForTimeout(2500);
  ok(await n.$eval('#q', (x) => !x.closest('.tkbar')) && await n.$eval('#view-drivers table.tk thead th:nth-child(3)', (x) => !x.draggable), '6 좁은 창(800px): 검색칸 원래 자리 · 머리글 끌기 없음');
  ok(!errs.length, '4 오류 없음 ' + errs.slice(0,2).join('|')); await b.close(); })();
