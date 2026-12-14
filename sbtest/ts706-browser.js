// (S706) 고정 서류 5종을 자료 제출로: 기사정보 창 [📄 자료 요청] · 서류 칸 [갱신 요청] → 요청 창 (그 서류 골라 둠) · 칸 상태 표시 · [확인하기] → 확인 완료 → 서류 칸 새 파일
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 (서버를 새로 띄운 뒤 한 번)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => {
  const S = await evq(`var out = {};
try {
  if (!props_().DOCS_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID', DriveApp.createFolder('시험 서류').getId()); _props = null; }
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  out.u = { id: D[0].id, name: D[0].name }; out.lic = str_(D[0].docLicense);
} catch (e) { out.err = String(e && e.message || e); }
JSON.stringify(out);`);
  if (S.err) { console.log('ERR', JSON.stringify(S)); process.exitCode = 1; return; }
  const shots = process.env.SHOTS || '', b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  await p.evaluate(() => { const a = document.querySelector('.nav a[data-view="drivers"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open') && g.querySelector('.ngh') && getComputedStyle(g.querySelector('.ngh')).display !== 'none') g.querySelector('.ngh').click(); a.click(); });
  await p.waitForTimeout(3000);
  const open = async () => { await p.evaluate((id) => { const tr = document.querySelector('tr[data-id="' + id + '"]'); if (tr) tr.click(); }, S.u.id); await p.waitForSelector('#dBody .docs', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500); await p.evaluate(() => { const t = document.querySelector('#dBody .dtabs .tab[data-dp="doc"]'); if (t) t.click(); }); await p.waitForTimeout(300); };
  const tabLbl = () => p.evaluate(() => (document.querySelector('#dBody .dtabs .tab[data-dp="doc"]') || {}).textContent || '');
  await open();
  // 1 머리에 [자료 요청] · 서류 칸마다 [갱신 요청]
  const t1 = await p.evaluate(() => ({ btn: !document.getElementById('dDocReq').classList.contains('hidden'), n: document.querySelectorAll('#dBody [data-docrq]').length, lic: !!document.querySelector('#dBody [data-docrq="license"]') }));
  ok(t1.btn && t1.n >= 4 && t1.lic, '1 기사정보 창: [자료 요청] · 서류 칸 [갱신 요청] ' + JSON.stringify(t1));
  if (shots) await p.screenshot({ path: shots + '/S706_기사정보창.png' });
  // 2 [자료 요청] → 요청 창 · 그 기사 들어가 있음 · 고정 서류 5종 고를 수 있음
  await p.click('#dDocReq'); await p.waitForSelector('#dqReqM:not(.hidden)', { timeout: 10000 });
  const t2 = await p.evaluate(() => ({ chips: document.querySelector('#dqReqB .dq-chips').innerText, fix: [...document.querySelectorAll('#dqReqB [data-dqrt^="fix_"]')].map((x) => x.innerText) }));
  ok(t2.chips.includes(S.u.name) && t2.fix.length === 5 && t2.fix.some((x) => /운전면허증 갱신/.test(x)), '2 [자료 요청] → 그 기사 · 고정 서류 5종 ' + JSON.stringify(t2));
  await p.click('#dqReqX');
  // 3 [갱신 요청] (면허증) → 그 서류 골라 둠 → 보내기 → 칸에 「갱신 요청함」 · 단추 사라짐
  await p.click('#dBody [data-docrq="license"]'); await p.waitForSelector('#dqReqM:not(.hidden)', { timeout: 10000 });
  const t3 = await p.evaluate(() => ({ on: (document.querySelector('#dqReqB [data-dqrt].on') || {}).dataset.dqrt, guide: document.getElementById('dqReqB').innerText }));
  if (shots) await p.screenshot({ path: shots + '/S706_갱신요청창.png' });
  await p.click('#dqReqGo'); await p.waitForTimeout(3000);
  const t3b = await p.evaluate(() => { const d = document.querySelector('#dBody [data-dropdoc="license"]'); return d ? { t: d.innerText.replace(/\s+/g, ' '), b: !!d.querySelector('[data-docrq]') } : null; });
  const tl3 = await tabLbl();
  ok(t3.on === 'fix_license' && /기사정보 › 서류 칸/.test(t3.guide) && t3b && /갱신 요청함/.test(t3b.t) && !t3b.b && /📄1/.test(tl3), '3 [갱신 요청] → 면허증 골라 둠 → 보내면 칸에 표시 ' + JSON.stringify([t3.on, t3b, tl3]));
  // 4 기사가 올림 → 다시 열면 「새 서류 올라옴」 · [확인하기]
  const U = await evq(`var ou = pmUser_, out = {}; pmUser_ = function () { return { id: '${S.u.id}' }; };
try { var o = docRows_().filter(function (x) { return x.driverId === '${S.u.id}' && x.typeId === 'fix_license' && x.status === DOC_ST.REQ; })[0]; out.id = o.id; out.up = api_docUp('x', o.id, [{ data: '${PNG}', mime: 'image/png' }], false).ok; } catch (e) { out.err = String(e && e.message || e); } finally { pmUser_ = ou; }
JSON.stringify(out);`);
  await p.click('#dClose'); await p.waitForTimeout(500); await open();
  const t4 = await p.evaluate(() => { const d = document.querySelector('#dBody [data-dropdoc="license"]'); return d ? { t: d.innerText.replace(/\s+/g, ' '), v: !!d.querySelector('[data-docrqv]') } : null; });
  ok(U.up && t4 && /새 서류 올라옴/.test(t4.t) && t4.v, '4 기사가 올리면 칸에 「새 서류 올라옴」 · [확인하기] ' + JSON.stringify([U, t4]));
  if (shots) await p.screenshot({ path: shots + '/S706_새서류올라옴.png' });
  // 5 [확인하기] → 보기 창 → 확인 완료 → 칸 표시 사라지고 서류 칸이 새 파일
  await p.click('#dBody [data-docrqv]'); await p.waitForSelector('#dqVImg img', { timeout: 15000 }).catch(() => {});
  await p.click('#dqVOk'); await p.waitForTimeout(3500);
  await p.evaluate(() => document.getElementById('dqVX').click()); await p.waitForTimeout(800);
  const t5 = await p.evaluate(() => { const d = document.querySelector('#dBody [data-dropdoc="license"]'); return d ? { t: d.innerText.replace(/\s+/g, ' '), rq: !!d.querySelector('[data-docrq]') } : null; });
  const lic = await evq(`JSON.stringify(str_(driverById_('${S.u.id}').docLicense))`);
  ok(t5 && !/갱신 요청함|새 서류/.test(t5.t) && /등록됨/.test(t5.t) && t5.rq && lic && lic !== S.lic, '5 확인 완료 → 칸 표시 사라짐 · 서류 칸 새 파일 ' + JSON.stringify(t5));
  // 6 새 기사 등록 창에는 [자료 요청] 없음
  await p.click('#dClose'); await p.waitForTimeout(500);
  const nb = await p.$('#newBtn'); let t6 = true;
  if (nb) { await nb.click(); await p.waitForTimeout(800); t6 = await p.evaluate(() => document.getElementById('dDocReq').classList.contains('hidden')); }
  ok(t6, '6 새 기사 등록 창에는 [자료 요청] 없음');
  ok(!errs.length, '7 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
