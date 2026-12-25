// (S989-57) 이관 · 용차 검토에서 나온 것: 옮겨 갈 캠프에 원래 있던 같은 번호 기사의 청구 줄 · 다른 번호와 섞인 용차 칸 · 취소 때 부담자 · 마감한 달 · 같은 노선 두 번 청구 · 일시단가 · 기사앱 변경 기록: ENG=<빌드> node sbtest/ts989-57.js
(async () => {
  const H = await require('./sim-h.js')(), { ca, ev } = H; let bad = 0;
  const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
  await ev("(function(){stlAppend_('stl_vendors',[{name:'히어로시험',ids:'runhero1',price:'900'}]);stlBump_();return 1})()");
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId,t:o.driverType,l:o.loginId}})");
  const fix = L.filter((d) => /^\d{3}[A-Z]$/.test(d.b)), P = fix[0], B = L.find((d) => d.t === '백업' && d.c === P.c), Q = fix.find((d) => d.c !== P.c && d.b.slice(0, 3) !== P.b.slice(0, 3));
  const camps = await ev("master_().camps.map(function(c){return {id:c.id,s:stlShort_(c.name)}})"), sh = (id) => camps.find((c) => c.id === id).s;
  const D = '2026-12-29', num = P.b.slice(0, 3), T = P.b.slice(3), cell = async (id) => (await ev("schCellsOf_('" + id + "',['" + D + "'])"))[D] || '';
  const put = async (id, v) => ca('adm_schSave', [{ row: id, date: D, value: v, old: await cell(id) }]);
  const lines = () => ev("stlRead_('stl_yongcha').filter(function(r){return r.date}).map(function(r){return r.payer+':'+r.route+':'+(r.unitCut||'')}).sort()");
  const mv = (o) => ca('adm_rcMove', Object.assign({ fromCampId: P.c, fromNum: num, toNum: '991', date: '2026-12-28', copyPrice: true }, o), !!o.dry);
  // 1 옮겨 갈 캠프에 같은 번호를 원래 맡는 기사
  await ev("(function(){var o=driverById_('" + Q.id + "');writeFields_(SH.DRIVERS,o._row,{baseRoute:'" + num + "Z'});return 1})()");
  await put(Q.id, '용차 히어로시험'); const l0 = await lines(); ok(l0.length === 1 && l0[0].includes(num + 'Z'), '1 준비 ' + l0);
  let r = await mv({ toCampId: Q.c }); ok(r.ok, '1 이관 ' + (r.msg || '')); ok(String(await lines()) === String(l0), '1 그 기사 청구 줄 그대로 ' + (await lines())); await ca('adm_rcCancel', r.moveId); await put(Q.id, '');
  // 2 다른 번호와 섞인 용차 칸은 그대로 + 알림
  const mix = '용차 히어로시험 (청구없음) [' + P.b + ',995B]'; await put(B.id, mix);
  r = await mv({ toCampId: Q.c, dry: true }); ok((r.warnings || []).some((x) => /다른 번호와 같이/.test(x)), '2 미리보기 알림 ' + (r.warnings || []).join('/').slice(0, 200));
  r = await mv({ toCampId: Q.c }); ok((await cell(B.id)) === mix, '2 섞인 칸 그대로 ' + (await cell(B.id))); await ca('adm_rcCancel', r.moveId);
  r = await mv({ toCampId: P.c }); ok((await cell(B.id)) === mix.replace(P.b, '991' + T), '2 같은 캠프면 바꿈 ' + (await cell(B.id))); await ca('adm_rcCancel', r.moveId); await put(B.id, '');
  // 3 취소는 부담자까지 맞는 줄만
  await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100, ' + B.name + ' 50]');
  await ev("(function(){var y=stlRead_('stl_yongcha').filter(function(r){return r.date})[0];stlSetRow_('stl_yongcha',y._row,{route:'991" + T + "'});stlBump_();return 1})()");
  const l3 = await lines(); r = await mv({ toCampId: P.c }); ok((await lines()).every((x) => x.includes(':991')), '3 이관 ' + (await lines())); await ca('adm_rcCancel', r.moveId); ok(String(await lines()) === String(l3), '3 취소 ' + (await lines()));
  // 3-2 같이 옮기는 백업 기사의 칸: 칸도 청구 줄도 새 번호
  const c32 = '용차 히어로시험 (청구없음) [' + P.b + '(D1) · 부담 ' + P.name + ' 100]'; await put(B.id, c32); const l32 = await lines();
  for (const to of [P.c, Q.c]) { r = await mv({ toCampId: to, backups: [B.id] }); ok(r.ok && /991/.test(await cell(B.id)) && (await lines()).every((x) => x.includes(':991' + T)), '3-2 백업과 같이 이관 ' + (await cell(B.id)) + ' / ' + (await lines()) + (r.msg || '')); r = await ca('adm_rcCancel', r.moveId); ok((await cell(B.id)) === c32 && String(await lines()) === String(l32), '3-2 취소 ' + (await cell(B.id)) + ' / ' + (await lines())); }
  // 3-3 칸 없이 청구 줄만 옛 번호여도 [이관 뒤 맞추기]에 나옴
  await put(B.id, ''); await put(P.id, '용차 히어로시험'); r = await mv({ toCampId: P.c }); await ev("(function(){var y=stlRead_('stl_yongcha').filter(function(r){return r.date})[0];stlSetRow_('stl_yongcha',y._row,{route:'" + P.b + "'});stlBump_();return 1})()");
  const mf = await ca('adm_rcMoveFix', true); ok(mf.ok && mf.cells >= 1, '3-3 맞추기 미리보기 ' + mf.cells); await ca('adm_rcMoveFix', false); ok((await lines()).every((x) => x.includes(':991')), '3-3 맞춤 ' + (await lines())); await ca('adm_rcCancel', r.moveId); await put(P.id, '');
  // 3-4 번호는 그대로이고 캠프만 바뀌는 이관 (S989-59)
  await put(P.id, '용차 히어로시험'); r = await mv({ toCampId: Q.c, toNum: num }); ok(r.ok, '3-4 이관 ' + (r.msg || '')); const m4 = await ca('adm_rcMoveFix', true); ok(m4.cells === 0, '3-4 맞출 것 없음 ' + JSON.stringify(m4).slice(0, 200)); await ca('adm_rcCancel', r.moveId); await put(P.id, '');
  await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100, ' + B.name + ' 50]'); await ev("(function(){var y=stlRead_('stl_yongcha').filter(function(r){return r.date})[0];stlSetRow_('stl_yongcha',y._row,{route:'995A'});stlBump_();return 1})()"); const l4 = await lines();
  // 4 마감한 달
  await ev("(function(){stlAppend_('stl_close',[{month:stlMonthOfDate_('" + D + "'),at:nowText_(),admin:'시험'}]);stlBump_();return 1})()");
  r = await mv({ toCampId: P.c }); ok(r.ok && String(await lines()) === String(l4), '4 마감한 달의 청구 줄은 그대로 ' + (await lines()));
  await ca('adm_rcCancel', r.moveId); await ev("(function(){var y=stlRead_('stl_close').filter(function(r){return r.admin==='시험'})[0];stlSetRow_('stl_close',y._row,{month:'',at:'',admin:''});stlBump_();return 1})()"); await put(B.id, '');
  // 5 같은 노선 두 번 청구 안 함 · 다른 노선은 자기 줄
  await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100]'); await put(P.id, '용차 히어로시험'); ok((await lines()).length === 1, '5 같은 노선 한 줄 ' + (await lines()));
  await put(B.id, ''); ok(String(await lines()) === P.name + ':' + P.b + ':', '5 다른 칸을 지우면 자기 줄이 생김 ' + (await lines()));
  await put(P.id, ''); await put(B.id, ''); await put(P.id, '용차 히어로시험'); await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100]'); ok(String(await lines()) === P.name + ':' + P.b + ':100', '5 거꾸로 넣어도 한 줄 ' + (await lines()));
  await put(P.id, ''); await put(B.id, ''); await ev("(function(){var o=driverById_('" + P.id + "');writeFields_(SH.DRIVERS,o._row,{baseRoute:'" + P.b + ",995B'});return 1})()");
  for (const rev of [0, 1]) { const A = () => put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100]'), Z = () => put(P.id, '용차 히어로시험'); await (rev ? Z() : A()); await (rev ? A() : Z()); ok(String(await lines()) === P.name + ':' + P.b + ':100,' + P.name + ':995B:', '5 일부만 겹치면 나머지 노선만 ' + (await lines())); await put(B.id, ''); ok(String(await lines()) === P.name + ':' + P.b + ',995B:', '5 풀면 다시 전부 ' + (await lines())); await put(P.id, ''); }
  await ev("(function(){var o=driverById_('" + P.id + "');writeFields_(SH.DRIVERS,o._row,{baseRoute:'" + P.b + "'});return 1})()");
  await put(P.id, ''); await put(B.id, '용차 히어로시험 (청구없음) [995B · 부담 ' + P.name + ' 100]'); await put(P.id, '용차 히어로시험'); ok((await lines()).length === 2, '5 다른 노선은 두 줄 ' + (await lines()));
  // 5-2 다른 노선의 부담 줄을 풀 때 자기 줄에 손으로 고친 값은 그대로 (자기 노선이 아닌 부담)
  await ev("(function(){var y=stlRead_('stl_yongcha').filter(function(r){return r.date&&r.route==='" + P.b + "'})[0];stlSetRow_('stl_yongcha',y._row,{payerPrice:'777'});stlBump_();return 1})()"); await put(B.id, ''); ok(await ev("stlRead_('stl_yongcha').some(function(r){return r.date&&str_(r.payerPrice)==='777'})"), '5-2 고친 값 그대로'); await put(P.id, '');
  // 5-3 손으로 적은 줄이 따로 있으면, 부담을 풀어도 남은 자기 줄이 사라지지 않음 (S989-59)
  await ev("(function(){var o=driverById_('" + P.id + "');writeFields_(SH.DRIVERS,o._row,{baseRoute:'" + P.b + ",995B'});return 1})()"); await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100]'); await put(P.id, '용차 히어로시험');
  await ev("(function(){stlAppend_('stl_yongcha',[{date:'" + D + "',who:'히어로시험',route:'996A',mode:'건당',payer:'" + P.name + "',payerId:'" + P.l + "'}]);stlBump_();return 1})()"); await put(B.id, ''); ok((await lines()).some((x) => x.includes(':995B:')), '5-3 남은 줄 그대로 ' + (await lines()));
  // 6 일시단가
  const tm = (routes, camp, route) => ev("stlTmpFor_({tmp:{X:[{price:'1200',routes:'" + routes + "'}]}},'X',{date:'" + D + "',camp:'" + camp + "',route:'" + route + "'})");
  ok(await tm('시흥 2|708C', '시흥2', '708C') === 1200 && await tm('시흥 2|708C', '군포1', '708C') === 0, '6 「시흥 2|708C」 는 시흥2만');
  ok(await tm('708CD', '시흥2', '708CD') === 1200 && await tm('시흥2 708CD', '시흥2', '708CD') === 1200 && await tm('708C', '시흥2', '708CD') === 0, '6 묶음 코드 줄');
  // 7 기사앱 변경 기록
  const sd = (t) => ev('seenDrv_(' + JSON.stringify(t) + ')'), Y = '용차 히어로 (청구없음) [212A · 부담 가기사 100, 나기사 50]';
  ok(await sd('출근, 강서1 ' + Y) === '출근, 강서1 용차' && await sd(Y) === '용차' && await sd(Y + ', 휴무') === '용차, 휴무' && await sd('강서1 용차 히어로') === '강서1 용차' && await sd('용차 한빛물류, 강서지점 (청구없음) [404A · 부담 김 100]') === '용차' && await sd('추가 배정 ' + Y) === '추가 배정 용차' && await sd('서초1-2 ' + Y) === '서초1-2 용차' && await sd('212A (용차 아님)') === '212A (용차 아님)', '7 합쳐 적힌 용차 기록 ' + await sd('출근, 강서1 ' + Y));
  console.log(bad ? '문제 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})();
