// (S695) 러너 사무실 자료 제출 화면: 올인원 자료제출 표 · 요청 보내기 · 설정 탭 · 스케줄 📄 · 기사앱 배너 → 올리기 → 올인원 보기 · 확인 완료
//  준비: SB_URL=http://127.0.0.1:8765/sbfake 사본을 _uisrv.js(ts1 seed)로 띄움
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const evq = async (src) => { let d = JSON.parse(await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text()); if (typeof d === 'string') d = JSON.parse(d); return d; };
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
(async () => {
  const S = await evq(`var oa = requireAdmin_, out = {}; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  if (!props_().DOCS_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID', DriveApp.createFolder('시험 서류').getId()); _props = null; }
  var D = readAll_(SH.DRIVERS).filter(function (o) { return o.status === '승인'; });
  var pdd = Utilities.formatDate(addDays_(new Date(), 1), CFG.TZ, 'yyyy-MM-dd');
  var r0 = readAll_(SH.DRIVERS).filter(function (x) { return x.id === D[0].id; })[0]; writeFields_(SH.DRIVERS, r0._row, { pwSalt: 'c2FsdHNhbHQ=', pwHash: hashPassword_('Test12345', 'c2FsdHNhbHQ='), pwMustChange: '' });
  out.pdd = pdd; out.u = { id: D[0].id, loginId: D[0].loginId, name: D[0].name }; out.d2 = D[1].name;
  out.r = adm_docReq('x', { driverIds: [D[0].id], typeId: 'med', reason: '결근 소명', date: pdd, due: 'auto' });
} catch (e) { out.err = String(e && e.message || e); } finally { requireAdmin_ = oa; }
JSON.stringify(out);`);
  if (S.err || !S.r || !S.r.ok) { console.log('ERR', S.err || JSON.stringify(S.r)); process.exitCode = 1; return; }
  const shots = process.env.SHOTS || '', b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto('http://127.0.0.1:8765/runner-sb/admin/');
  await p.waitForSelector('#sbEm', { state: 'visible' }); await p.fill('#sbEm', 'me@x'); await p.fill('#sbPw', 'pw'); await p.click('#sbBox button.pri');
  await p.waitForSelector('#lgId', { state: 'visible', timeout: 30000 }); await p.fill('#lgId', 'boss'); await p.fill('#lgPw', 'anything1'); await p.click('#lgBtn');
  await p.waitForTimeout(5000); await p.addStyleTag({ content: '#instPop{display:none!important}' });
  const nav = (v) => p.evaluate((v) => { const a = document.querySelector('.nav a[data-view="' + v + '"]'); const g = a.closest('.ng'); if (g && !g.classList.contains('open')) g.querySelector('.ngh').click(); a.click(); }, v);
  // 1 자료제출 표
  await nav('docs'); await p.waitForSelector('#dqBody table', { timeout: 15000 }).catch(() => {});
  const t1 = await p.evaluate(() => ({ kpi: document.querySelector('#dqKpi').innerText.replace(/\s+/g, ' '), row: (document.querySelector('#dqBody tbody tr') || {}).innerText || '' }));
  ok(/미제출/.test(t1.kpi) && /진료확인서/.test(t1.row) && /요청함/.test(t1.row), '1 자료제출 표: 진료확인서 · 요청함 ' + JSON.stringify(t1).slice(0, 160));
  // 2 요청 보내기 창: 이름 검색 → 고르기 → 보내기
  await p.click('#dqNew'); await p.waitForSelector('#dqReqM:not(.hidden)');
  await p.fill('#dqRqQ', S.d2); await p.waitForTimeout(300);
  await p.click('#dqReqB [data-dqra]'); await p.click('#dqReqB [data-dqrt="ins"]'); await p.fill('#dqRqWhy', '보험 갱신');
  if (shots) await p.screenshot({ path: shots + '/S695_요청보내기.png' });
  await p.click('#dqReqGo'); await p.waitForTimeout(2500);
  const n2 = await evq("JSON.stringify(docRows_().filter(function (o) { return o.typeId === 'ins' && o.reason === '보험 갱신'; }).length)");
  ok(n2 === 1 && await p.evaluate(() => document.getElementById('dqReqM').classList.contains('hidden')), '2 요청 보내기 → 저장됨 (' + n2 + ')');
  // 3 설정 탭
  await nav('uiset'); await p.waitForTimeout(1500); await p.click('#cfgTabs [data-cfgt="doc"]'); await p.waitForSelector('#cfgDoc .dqc-t', { timeout: 15000 }).catch(() => {});
  await p.click('#cfgDoc tr[data-dqcs="acc"]'); await p.click('#cfgDoc [data-dqcd="7"]'); await p.click('#dqcSave'); await p.waitForTimeout(2000);
  const c3 = await evq("JSON.stringify(docTypeOf_(docCfg_(), 'acc').due)");
  ok(c3 === 7, '3 설정 › 자료 제출: 사고 사진 기본 기한 7일로 저장 (' + c3 + ')');
  if (shots) { await p.click('#cfgDoc tr[data-dqcs="med"]'); await p.screenshot({ path: shots + '/S695_설정.png' }); }
  // 4 스케줄 칸 📄
  await nav('sched'); await p.waitForTimeout(5000);
  const m4 = await p.evaluate(() => [...document.querySelectorAll('#sGrid td.c i.ci-doc')].map((i) => i.className));
  ok(m4.length >= 1 && /req/.test(m4[0]), '4 기사스케줄 그 날 칸에 📄 요청함 표시 ' + JSON.stringify(m4));
  ok(!errs.length, '5 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  // 기사앱: 배너 → 올리기 → 동의 → 제출
  const q = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: shots ? 2 : 1 })).newPage();
  const e2 = []; q.on('pageerror', (e) => e2.push(e.message)); q.on('dialog', (d) => d.dismiss());
  await q.goto('http://127.0.0.1:8765/runner-sb/'); await q.waitForSelector('#lgId', { state: 'visible', timeout: 30000 });
  await q.fill('#lgId', S.u.loginId); await q.fill('#lgPw', 'Test12345'); await q.click('#lgBtn');
  await q.waitForSelector('#mSched', { state: 'visible', timeout: 30000 }).catch(async (e) => { await q.screenshot({ path: '/tmp/s693/fail.png' }); console.log('ERRS', JSON.stringify(e2), await q.evaluate(() => [...document.querySelectorAll('section.on,.view.on')].map((x) => x.id).join(','))); throw e; }); await q.addStyleTag({ content: '#instPop,#pushPop,#ntPop,#dirPop,#bibM,.pmbanner{display:none!important}' });
  await q.waitForSelector('#docBan:not(.hidden)', { timeout: 15000 }).catch(() => {});
  const bn = await q.evaluate(() => { const x = document.getElementById('docBan'); return x && !x.classList.contains('hidden') ? x.innerText.replace(/\s+/g, ' ') : ''; });
  ok(/서류를 요청했어요/.test(bn) && /진료확인서/.test(bn), '6 기사앱 홈 배너 (' + bn + ')');
  if (shots) await q.screenshot({ path: shots + '/S695_기사앱홈.png' });
  await q.click('#docBan'); await q.waitForTimeout(1500);
  const onUp = await q.evaluate(() => document.getElementById('v-docup').classList.contains('on'));
  ok(onUp, '7 배너 → 바로 올리기 화면 (한 건)');
  await q.setInputFiles('#duAlbF', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') }); await q.waitForTimeout(1500);
  await q.click('#duGo'); await q.waitForTimeout(800);
  const st0 = await evq("JSON.stringify(docRows_().filter(function (o) { return o.typeId === 'med'; })[0].status)");
  ok(st0 === '요청함', '8 동의 안 하면 안 올라감 (' + st0 + ')');
  await q.check('#duOk');
  if (shots) await q.screenshot({ path: shots + '/S695_올리기.png' });
  await q.click('#duGo'); await q.waitForTimeout(4000);
  const st1 = await evq("JSON.stringify(docRows_().filter(function (o) { return o.typeId === 'med'; })[0].status)");
  ok(st1 === '제출됨' && await q.evaluate(() => document.getElementById('v-docs').classList.contains('on')), '9 제출 → 목록으로 · 제출됨 (' + st1 + ')');
  if (shots) await q.screenshot({ path: shots + '/S695_기사앱목록.png', fullPage: true });
  await q.evaluate(() => { document.getElementById('dsBack').click(); });
  await q.waitForTimeout(1500); await q.evaluate(() => { const g = document.querySelector('.mygrp[data-grp="acc"]'); if (g && !g.classList.contains('open')) g.querySelector('[data-grp-t]').click(); });
  const row = await q.evaluate(() => (document.querySelector('[data-my="docs"]') || {}).innerText || '');
  ok(/러너 사무실 자료 제출/.test(row), '10 마이페이지 › 내 계정 › 러너 사무실 자료 제출');
  ok(!e2.length, '11 기사앱 오류 없음 ' + e2.slice(0, 2).join(' | '));
  // 올인원: 보기 → 확인 완료
  await nav('docs'); await p.waitForTimeout(3000);
  await p.click('#dqBody [data-dqv]'); await p.waitForSelector('#dqVImg img', { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => !!document.querySelector('#dqVImg img')), '12 보기: 올린 사진이 열림');
  if (shots) await p.screenshot({ path: shots + '/S695_보기.png' });
  await p.click('#dqVOk'); await p.waitForTimeout(2500);
  const st2 = await evq("JSON.stringify(docRows_().filter(function (o) { return o.typeId === 'med'; })[0].status)");
  ok(st2 === '확인 완료', '13 확인 완료 (' + st2 + ')');
  const lg = await evq("JSON.stringify(readAll_(SH.ALOG).filter(function (o) { return /서류 열람/.test(JSON.stringify(o)); }).length)");
  ok(lg >= 1, '14 열람 기록이 남음 (' + lg + ')');
  ok(!errs.length, '15 관리자 화면 오류 없음 ' + errs.slice(0, 2).join(' | '));
  await b.close();
})();
