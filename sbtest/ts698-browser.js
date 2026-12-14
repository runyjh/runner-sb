// (S698) 배번호 최종서류를 자료 제출로: 올인원 배번호 창 칸별 상태 · [확인하기] → 자료 제출 보기 창 → 확인 완료 · 자료제출 표 · 요청 창 배번호 · 기사앱 한 장 올리기 · 진행현황 → 자료 제출
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움 (서버를 새로 띄운 뒤 한 번)
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => {
  const S = await evq(`var oa = requireAdmin_, ou = pmUser_, out = {}; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  if (!props_().DOCS_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID', DriveApp.createFolder('시험 서류').getId()); _props = null; }
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ=') }); forgetDriver_(r0);
  out.u = { id: D[0].id, loginId: D[0].loginId, name: D[0].name };
  var bid = uniqId_('BT'); appendObj_(SH.BIB, { id: bid, driverId: String(D[0].id), name: D[0].name, status: BST.SUBMITTED, kind: '신규', createdAt: todayText_(), updatedAt: nowText_() });
  out.ap = adm_bibStatus('x', bid, 'approve', '89배1234').ok; out.bid = bid;
  pmUser_ = function () { return { id: String(D[0].id) }; };
  var rows = docRows_().filter(function (o) { return o.bibId === bid; });
  out.permit = rows.filter(function (o) { return o.typeId === 'bib_permit'; })[0].id; out.car = rows.filter(function (o) { return o.typeId === 'bib_car'; })[0].id;
  out.up = api_docUp('x', out.permit, [{ data: '${PNG}', mime: 'image/png' }], false).ok;
} catch (e) { out.err = String(e && e.message || e); } finally { requireAdmin_ = oa; pmUser_ = ou; }
JSON.stringify(out);`);
  if (S.err || !S.ap || !S.up) { console.log('ERR', JSON.stringify(S)); process.exitCode = 1; return; }
  const shots = process.env.SHOTS || '', b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  // 1 배번호 창: 칸별 상태 · [확인하기]
  await nav('bib'); await p.waitForTimeout(2500);
  await p.evaluate((id) => { const tr = document.querySelector('#brows tr[data-id="' + id + '"]'); if (tr) tr.click(); }, S.bid);
  await p.waitForSelector('#bBody .bdoc3', { timeout: 15000 }).catch(() => {});
  const t1 = await p.evaluate(() => { const x = document.querySelector('#bBody .bdoc3'); return x ? x.innerText.replace(/\s+/g, ' ') : ''; });
  ok(/화물운송 허가증 제출됨/.test(t1) && /확인하기/.test(t1) && /자동차등록증 아직 안 냄/.test(t1) && /대신 올리기/.test(t1) && !/쿠팡에 보냈음/.test(await p.evaluate(() => document.getElementById('bBody').innerText)), '1 배번호 창: 칸별 상태 · 확인하기 · 아직 쿠팡 단추 없음 ' + t1.slice(0, 160));
  if (shots) await p.screenshot({ path: shots + '/S698_배번호창.png' });
  // 2 [확인하기] → 자료 제출 보기 창 → 확인 완료 → 배번호 창도 새로
  await p.click('#bBody [data-bact="docchk"]'); await p.waitForSelector('#dqVImg img', { timeout: 15000 }).catch(() => {});
  const v2 = await p.evaluate(() => !document.getElementById('dqVM').classList.contains('hidden') && !!document.querySelector('#dqVImg img'));
  if (shots) await p.screenshot({ path: shots + '/S698_확인하기.png' });
  await p.click('#dqVOk'); await p.waitForTimeout(3000);
  const st2 = await evq("JSON.stringify(docById_('" + S.permit + "').status)");
  await p.evaluate(() => document.getElementById('dqVX').click()); await p.waitForTimeout(1500);
  const t2 = await p.evaluate(() => (document.querySelector('#bBody .bdoc3') || {}).innerText || '');
  ok(v2 && st2 === '확인 완료' && /허가증 확인 완료/.test(t2.replace(/\s+/g, ' ')), '2 확인하기 → 보기 창 → 확인 완료 · 배번호 창도 바뀜 (' + st2 + ')');
  // 3 자료제출 표: 🔢 칸 · 취소(✕) 없음
  await nav('docs'); await p.waitForTimeout(3000);
  const t3 = await p.evaluate((id) => { const tr = [...document.querySelectorAll('#dqBody tbody tr')].find((r) => r.querySelector('[data-dqrm="' + id + '"]')); return tr ? { t: tr.innerText.replace(/\s+/g, ' '), x: !!tr.querySelector('[data-dqcx]') } : null; }, S.car);
  ok(t3 && /🔢 자동차등록증/.test(t3.t) && /배번호 최종서류/.test(t3.t) && !t3.x, '3 자료제출 표: 배번호 칸 · 취소 단추 없음 ' + JSON.stringify(t3));
  // 4 요청 보내기 창: 배번호 최종서류 3종 고르면 이유 · 날짜 · 기한 칸 숨김
  await p.click('#dqNew'); await p.waitForSelector('#dqReqM:not(.hidden)');
  await p.click('#dqReqB [data-dqrt="bib"]'); await p.waitForTimeout(300);
  const t4 = await p.evaluate(() => ({ why: !!document.getElementById('dqRqWhy'), txt: document.getElementById('dqReqB').innerText }));
  ok(!t4.why && /최종서류 단계/.test(t4.txt), '4 요청 창: 배번호 3종은 이유 · 기한 칸 없이 안내만');
  if (shots) await p.screenshot({ path: shots + '/S698_요청창.png' });
  await p.click('#dqReqX');
  ok(!errs.length, '5 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  // 기사앱
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }).catch(() => {});
  await q.waitForSelector('#docBan:not(.hidden)', { timeout: 15000 }).catch(() => {});
  await q.addStyleTag({ content: '#instPop,#ntPop,#pushPop,#dirPop{display:none!important}' });
  const bn = await q.evaluate(() => ({ doc: (document.getElementById('docBan') || {}).innerText || '', bib: document.getElementById('bibBox') && !document.getElementById('bibBox').classList.contains('hidden') ? document.getElementById('bibBox').innerText : '' }));
  ok(/서류를 요청했어요/.test(bn.doc) && /외 1건/.test(bn.doc) && !/최종제출/.test(bn.bib), '6 기사앱 홈: 자료 제출 배너 (배번호 상자 없음) ' + JSON.stringify(bn).replace(/\s+/g, ' '));
  await q.click('#docBan'); await q.waitForTimeout(1500);
  const l7 = await q.evaluate(() => document.getElementById('docList').innerText.replace(/\s+/g, ' '));
  ok(/내야 할 서류 2/.test(l7) && /자동차등록증/.test(l7) && /화물운송 허가증 확인 완료/.test(l7), '7 자료 제출 목록: 남은 2칸 · 허가증 확인 완료 ' + l7.slice(0, 120));
  if (shots) await q.screenshot({ path: shots + '/S698_기사앱목록.png', fullPage: true });
  await q.click('#docList [data-docup="' + S.car + '"]'); await q.waitForTimeout(800);
  await q.setInputFiles('#duAlbF', [{ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') }, { name: 'b.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') }]); await q.waitForTimeout(1500);
  const t8 = await q.evaluate(() => ({ n: document.querySelectorAll('#duBody .dth:not(.wait)').length, pick: !!document.getElementById('duAlb'), hint: document.getElementById('duBody').innerText }));
  ok(t8.n === 1 && !t8.pick && /한 장만/.test(t8.hint), '8 배번호 칸은 한 장만 고름 ' + JSON.stringify({ n: t8.n, pick: t8.pick }));
  if (shots) await q.screenshot({ path: shots + '/S698_기사앱올리기.png' });
  await q.click('#duGo'); await q.waitForTimeout(4000);
  const st9 = await evq("JSON.stringify([docById_('" + S.car + "').status, !!bibById_('" + S.bid + "').docCar])");
  ok(JSON.stringify(st9) === JSON.stringify(['제출됨', true]), '9 제출 → 제출됨 · 신청서 칸에도 ' + JSON.stringify(st9));
  // 10 마이페이지 배번호 진행현황 [서류 올리기] → 자료 제출
  await q.evaluate(() => document.getElementById('dsBack').click()); await q.waitForTimeout(2500);
  const hasGo = await q.evaluate(() => !!document.querySelector('[data-bibgo]'));
  if (hasGo) { await q.evaluate(() => document.querySelector('[data-bibgo]').click()); await q.waitForTimeout(1200); }
  const onDocs = await q.evaluate(() => document.getElementById('v-docs').classList.contains('on'));
  ok(hasGo && onDocs, '10 배번호 진행현황 [서류 올리기] → 자료 제출 ' + JSON.stringify({ hasGo, onDocs }));
  ok(!e2.length, '11 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  await b.close();
})();
