// (S712) 스케줄 도구 줄: 1280px 폭에서도 한 줄 · 표 열 순서를 바꾼 표에만 「↺ 열 순서」(처음대로)
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄운 뒤 실행
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch(), shots = process.env.SHOTS || '';
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.dismiss());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const go = async (v, ms) => { await p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) { const h = g.querySelector('.ngh'); h && h.click(); } a.click(); }, v); await p.waitForTimeout(ms || 1800); };
  // ── 스케줄 도구 줄
  await go('sched', 4500);
  const m = () => p.evaluate(() => { const s = document.getElementById('view-sched'), st = s.querySelector('.stools'), vis = (e) => !!e && e.getClientRects().length > 0; const tops = Array.from(st.querySelectorAll('button, input, select')).filter(vis).filter((e) => !e.closest('#sMoreBox, #sOdBox')).map((e) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2));
    const up = document.querySelector('#sUpload'), sv = document.querySelector('#sSave');
    return { h: Math.round(st.getBoundingClientRect().height), spread: Math.max(...tops) - Math.min(...tops), up: up.innerText.trim(), upVis: vis(up), svW: Math.round(sv.getBoundingClientRect().width), cnt: vis(document.querySelector('#sCount')), over: document.documentElement.scrollWidth > innerWidth + 2,
      all: ['#sMode', '#sPrev', '#sToday', '#sNext', '#sDate', '#sCamp', '#sQ', '#sUpload', '#cmOpen', '#sReload', '#sMoreWrap'].filter((q) => !vis(document.querySelector(q))).join(',') }; });
  const a = await m();
  ok(a.h <= 44 && a.spread <= 8 && !a.over, '1 1280px: 스케줄 도구 줄 한 줄 (높이 ' + a.h + ')');
  ok(a.all === '' && a.upVis && a.up === '업로드', '2 단추는 모두 그대로 있고 자리도 그대로 (어드민 업로드 → 「' + a.up + '」) ' + a.all);
  if (shots) await p.screenshot({ path: shots + '/S712_스케줄_1280.png', clip: { x: 0, y: 0, width: 1280, height: 260 } });
  // 저장 표시: 저장 중 · 실패 글자는 그대로 보임
  const sv = await p.evaluate(() => { const e = document.querySelector('#sSave'), was = e.className, t = e.textContent; e.className = 'ssave err'; e.textContent = '저장 실패 · 다시 시도'; const fs = parseFloat(getComputedStyle(e).fontSize); e.className = was; e.textContent = t; return { fs, ok: parseFloat(getComputedStyle(e).fontSize), bf: getComputedStyle(e, '::before').content }; });
  ok(sv.fs >= 11 && sv.ok === 0 && /저장/.test(sv.bf), '3 저장 표시: 평소엔 「✓ 저장」 · 실패 글자는 그대로 크게');
  await p.setViewportSize({ width: 1366, height: 800 }); await p.waitForTimeout(500); const a2 = await m();
  await p.setViewportSize({ width: 1600, height: 900 }); await p.waitForTimeout(500); const a3 = await m(); // (S738) 줄이는 폭이 1599 까지로 넓어짐
  ok(a2.h <= 44 && a3.h <= 44 && a3.up === '어드민 업로드' && a3.cnt, '4 1366px 한 줄 · 1600px 은 예전 그대로 (「' + a3.up + '」 · 건수 보임)');
  // ── 열 순서 처음대로
  await go('drivers');
  const T = '#view-drivers table.tk';
  const heads = () => p.$$eval(T + ' thead th', (L) => L.filter((c) => c.style.display !== 'none').map((c) => c.textContent.replace(/[▲▼]/g, '').trim()));
  const roVis = () => p.evaluate(() => { const e = document.querySelector('#view-drivers .tkbar .tk-ro'); return !!e && e.getClientRects().length > 0; });
  const h0 = await heads();
  ok(!(await roVis()), '5 순서를 안 바꾼 표에는 「↺ 열 순서」 없음');
  const iName = h0.indexOf('이름'), iTel = h0.indexOf('연락처');
  await p.dragAndDrop(T + ' thead th:nth-child(' + (iTel + 1) + ')', T + ' thead th:nth-child(' + (iName + 1) + ')', { targetPosition: { x: 4, y: 10 } }); await p.waitForTimeout(500);
  const h1 = await heads();
  ok(h1.join('|') !== h0.join('|') && await roVis(), '6 머리글을 끌어 옮기면 「↺ 열 순서」 가 나옴');
  if (shots) await p.screenshot({ path: shots + '/S712_열순서.png', clip: { x: 0, y: 0, width: 1440, height: 360 } });
  await p.reload(); await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' }); await go('drivers');
  ok((await heads()).join('|') === h1.join('|') && await roVis(), '6-2 새로고침해도 바꾼 순서 · 「↺ 열 순서」 그대로 (처음 그릴 때부터 보임)');
  await p.fill('#view-drivers .tkbar input', '기사'); await p.waitForTimeout(600);
  await p.click('#view-drivers .tkbar .tk-ro'); await p.waitForTimeout(400);
  const q = await p.$eval('#view-drivers .tkbar input', (e) => e.value);
  const fc = await p.evaluate(() => document.activeElement && document.activeElement.className);
  ok((await heads()).join('|') === h0.join('|') && !(await roVis()) && q === '기사' && /tk-rs/.test(fc || ''), '7 누르면 처음 순서로 · 단추는 사라짐 · 검색 글자는 그대로 · 초점은 옆 「초기화」로');
  await p.reload(); await p.waitForTimeout(6000); await p.addStyleTag({ content: '#instPop{display:none!important}' }); await go('drivers');
  ok((await heads()).join('|') === h0.join('|') && !(await roVis()), '8 새로고침 뒤에도 처음 순서');
  ok(!errs.length, '9 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 600)); process.exitCode = 1; });
