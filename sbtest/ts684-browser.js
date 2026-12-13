// S684 기사 정보 창 (PC): 오른쪽 서랍 → 가운데 팝업 · 탭 6개 (기본 · 차량 · 계좌 · 사업자 · 서류 N/M · 메모) · 바뀐 탭 점 · 휴대폰 · 좁은 창은 그대로
const { chromium, devices } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = (p, src) => p.evaluate(async (src) => (await fetch('/__eval', { method: 'POST', body: src })).text(), src);
async function open(b, ctxOpt) {
  const p = await (await b.newContext(ctxOpt)).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible', timeout: 20000 }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await ev(p, "if (!adminByLogin_('boss')) appendObj_(SH.ADMINS, { id: 'A9', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 'ok'");
  await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(4000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="drivers"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open') && g.querySelector('.ngh') && getComputedStyle(g.querySelector('.ngh')).display !== 'none') g.querySelector('.ngh').click(); a.click(); });
  await p.waitForSelector('#rows tr[data-id]', { timeout: 30000 });
  await p.evaluate(() => document.querySelector('#rows tr[data-id] td:nth-child(2)').click());
  await p.waitForSelector('#dBody .dtabs .tab', { timeout: 20000 }); await p.waitForTimeout(800);
  return { p, errs };
}
(async () => {
  const b = await chromium.launch();
  // PC
  const { p, errs } = await open(b, { viewport: { width: 1440, height: 900 } });
  const r = await p.evaluate(() => { const x = document.querySelector('#drawer').getBoundingClientRect(); return { cx: Math.round(x.left + x.width / 2), cy: Math.round(x.top + x.height / 2), w: Math.round(x.width) }; });
  ok(Math.abs(r.cx - 720) < 3 && Math.abs(r.cy - 450) < 3 && r.w === 800, '1 PC: 가운데 팝업 (너비 800) ' + JSON.stringify(r));
  const tabs = await p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.textContent));
  ok(tabs.length === 6 && tabs[0] === '기본' && tabs[1] === '차량' && tabs[2] === '계좌' && tabs[3] === '사업자' && /^서류 \d+\/\d+$/.test(tabs[4]) && tabs[5] === '메모', '2 탭 6개 ' + JSON.stringify(tabs));
  const orphan = await p.evaluate(() => { const ks = [...document.querySelectorAll('#dBody .dtabs .tab')].map((t) => t.dataset.dp); return [...document.querySelectorAll('#dBody > .sec')].filter((s) => !ks.includes(s.dataset.dp)).length; });
  ok(orphan === 0, '3 모든 칸 묶음이 어느 탭엔가 있음 (빠진 칸 없음)');
  const mainH = await p.$$eval('#dBody .sec[data-dp="main"] h4', (L) => L.map((h) => h.childNodes[0].nodeValue.trim()));
  ok(mainH.includes('기본 정보') && mainH.includes('계정') && mainH.includes('배정 캠프 · 라우트'), '4 기본 탭 = 근무·배정 + 기본 정보 + 계정 ' + JSON.stringify(mainH));
  const sub = await p.$eval('#dSub', (x) => [x.textContent, getComputedStyle(x).display]);
  ok(sub[0].length > 0 && sub[1] !== 'none', '5 이름 아래 한 줄 (캠프 · 노선 · 단가코드 · 근무상태) ' + JSON.stringify(sub));
  ok(await p.$eval('#dMsg', (x) => x.textContent === ''), '6 아래 안내 문장 없음');
  ok(await p.evaluate(() => [...document.querySelectorAll('#dBody .sec h4 small.sub')].every((x) => getComputedStyle(x).display === 'none')), '7 제목 옆 설명 문장 숨김');
  await p.evaluate(() => [...document.querySelectorAll('#dBody .dtabs .tab')][1].click()); await p.waitForTimeout(200);
  const car = 'T' + Date.now().toString().slice(-6);
  await p.fill('#dBody [data-k="carNo"]', car); await p.waitForTimeout(200);
  const dots = await p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.classList.contains('chg')));
  ok(dots[1] && !dots[0] && !dots[2], '8 바뀐 칸이 있는 탭(차량)에만 점 ' + JSON.stringify(dots));
  ok(await p.$eval('#dSave', (x) => !x.disabled), '9 저장 버튼 켜짐');
  const id = await p.evaluate(() => document.querySelector('#rows tr[data-id]').dataset.id);
  await p.click('#dSave'); await p.waitForTimeout(2500);
  let sv = await ev(p, "JSON.stringify([driverById_(" + JSON.stringify(id) + ").carNo])"); try { sv = JSON.parse(sv); if (typeof sv === 'string') sv = JSON.parse(sv); } catch (e) {}
  ok(JSON.stringify(sv) === JSON.stringify([car]), '10 저장하면 서버에 그대로 ' + JSON.stringify(sv));
  await p.evaluate(() => document.querySelector('#rows tr[data-id] td:nth-child(2)').click()); await p.waitForSelector('#dBody .dtabs .tab'); await p.waitForTimeout(800);
  await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(400);
  const t1 = await p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.textContent));
  const h1 = await p.$$eval('#dBody > .sec h4', (L) => L.map((h) => h.childNodes[0].nodeValue.trim()));
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(400);
  const t2 = await p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.textContent));
  ok(t1[0] === '근무 · 배정' && t1.length === 9 && h1.indexOf('기본 정보') < h1.indexOf('자격 · 면허') && h1.indexOf('계정') === h1.length - 1 && t2.length === 6 && t2[0] === '기본', '10-2 창 크기를 바꾸면 탭을 다시 만듦 (좁음 = 예전 9개 · 원래 순서 / 넓음 = 6개) ' + JSON.stringify([t1.length, t2.length]));
  ok(await p.$eval('#dBody .dtabs', (x) => x.getAttribute('role') === 'tablist') && await p.$eval('#dBody .dtabs .tab.on', (x) => x.getAttribute('aria-selected') === 'true') && await p.$eval('#drawer', (x) => x.getAttribute('role') === 'dialog'), '10-3 팝업 · 탭 역할 표시 (화면 읽기)');
  await p.click('#dClose'); await p.waitForTimeout(300);
  await p.click('#drvNew'); await p.waitForTimeout(800);
  ok(await p.$eval('#dSub', (x) => x.textContent === '') && await p.$eval('#dTitle', (x) => x.textContent === '새 기사 등록'), '10-4 새 기사 등록 창에 앞 기사 정보 줄이 남지 않음');
  await p.click('#dClose'); await p.waitForTimeout(300);
  ok(!errs.length, '11 화면 오류 없음 ' + errs.join(' | '));
  // 좁은 창 · 휴대폰: 예전 그대로
  const n = await open(b, { viewport: { width: 800, height: 900 } });
  const nt = await n.p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.textContent));
  const nr = await n.p.evaluate(() => Math.round(document.querySelector('#drawer').getBoundingClientRect().right));
  ok(nt[0] === '근무 · 배정' && nt.length > 6 && nr === 800, '12 좁은 창(800): 예전 오른쪽 서랍 · 예전 탭 ' + JSON.stringify([nt.length, nr]));
  const m = await open(b, devices['iPhone 13']);
  const mt = await m.p.$$eval('#dBody .dtabs .tab', (L) => L.map((x) => x.textContent));
  ok(mt[0] === '근무 · 배정' && await m.p.$eval('#dSub', (x) => getComputedStyle(x).display === 'none'), '13 휴대폰: 예전 그대로 ' + JSON.stringify(mt.slice(0, 3)));
  ok(!n.errs.length && !m.errs.length, '14 좁은 창 · 휴대폰 오류 없음 ' + n.errs.concat(m.errs).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
