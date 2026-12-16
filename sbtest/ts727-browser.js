// S727 SLA 탭: 캠프 이름이 안 붙은 쿠팡 캠프코드 한 줄 (추천 캠프 미리 골라 둠) → [연결] → 줄 사라지고 SLA 표가 그 캠프로
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js 로 띄우고 ts727-server.js 를 먼저 실행 (F_SSG9 · SWN_9 미연결 상태로 끝남)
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
  await p.$eval('.nav a[data-view="route"]', (a) => a.click()); await p.waitForTimeout(1500); await p.$eval('[data-rtv="perf"]', (a) => a.click());
  await p.waitForTimeout(1000); await p.$eval('.nav a[data-rtv-go="sla"]', (a) => a.click()); /* (S749) SLA 는 왼쪽 메뉴 */
  await p.waitForSelector('.sla-unk', { timeout: 20000 }); await p.waitForTimeout(500);
  const lines = await p.$$eval('.sla-unk', (L) => L.map((d) => ({ code: d.dataset.slu, sel: d.querySelector('select').selectedOptions[0].textContent, sub: d.querySelector('.sub').textContent })));
  const s = lines.find((x) => x.code === 'F_SSG9'), w = lines.find((x) => x.code === 'SWN_9');
  ok(s && /^F_삼성7/.test(s.sel), '1 F_SSG9 줄 · 추천 캠프 F_삼성7 미리 골라 둠 ' + JSON.stringify(s));
  ok(w && w.sel === '캠프 고르기', '2 SWN_9 줄 · 추천 없음 (고르기) ' + JSON.stringify(w));
  if (process.env.SHOT) { const box = await p.evaluateHandle(() => document.querySelector('.sla-unk').closest('.sec')); await p.addStyleTag({ content: '.sec{max-height:none}' }); await box.asElement().screenshot({ path: process.env.SHOT, clip: undefined }); }
  const wid = await p.$eval('[data-slsel="SWN_9"]', (e) => [...e.options].find((o) => /^수원9/.test(o.textContent)).value);
  await p.selectOption('[data-slsel="SWN_9"]', wid);
  ok(await p.$eval('[data-slhit="SWN_9"]', (e) => e.textContent) === '라우트 1/1', '2b 캠프를 고르면 라우트 맞은 수도 그 캠프로 (1/1)');
  await p.click('.sla-unk[data-slu="F_SSG9"] [data-sllink]');
  await p.waitForFunction(() => !document.querySelector('.sla-unk[data-slu="F_SSG9"]'), null, { timeout: 15000 });
  const t = await p.$eval('#toast', (e) => e.textContent).catch(() => '');
  ok(/F_SSG9 → F_삼성7/.test(t), '3 연결 알림 ' + t);
  ok(!!(await p.$('.sla-unk[data-slu="SWN_9"]')) && (await p.$eval('[data-slsel="SWN_9"]', (e) => e.value)) === wid, '4 SWN_9 줄은 그대로 · 고르던 캠프도 그대로');
  const back = await p.evaluate(() => fetch('/__eval', { method: 'POST', body: "(function(){var oa=requireAdmin_;requireAdmin_=function(){return {id:'boss'}};try{return slaAll_().filter(function(o){return o.cpCamp==='F_SSG9'}).map(function(o){return o.camp})}finally{requireAdmin_=oa}})()" }).then((r) => r.json()).catch(() => null));
  ok(Array.isArray(back) && back.length >= 8 && back.every((x) => x === 'F_삼성7'), '5 서버 자료도 F_삼성7 로 ' + JSON.stringify(back));
  ok(!errs.length, '6 화면 오류 없음 ' + errs.join(' / '));
  await b.close();
})();
