// (S989-11~14) 코덱스 검토에서 나온 것: 지난 날짜 이관 · 이관 순서 · 취소 뒤 노선 · 단가 / 가불 상환 기록 / 통장 분류 / 다른 캠프의 같은 번호
//  사용: node sbtest/ts989-11.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  let now = Date.parse('2026-12-24T10:00:00+09:00'); KD.__setClock(() => now);
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,b:o.baseRoute,c:o.schCampId}})");
  const C = L[0].c, CL = L.filter((x) => x.c === C), nums = [...new Set(CL.map((x) => x.b.slice(0, 3)))];
  const sv = (x, date, r) => ca('adm_rcSave', { driverId: x.id, date, toCampId: C, toRoute: r, force: true });
  const mv = (n, to, date) => ca('adm_rcMove', { fromCampId: C, fromNum: n, toNum: to, date, toCampId: C, copyPrice: true, backups: [] }, false);
  const at = (x, t) => ev("rcHome_(driverById_('" + x.id + "'),'" + t + "').baseRoute"), of = (n) => CL.find((x) => x.b.slice(0, 3) === n);
  const pr = (n) => ev("readAll_(SH.PRICES).filter(function(p){return p.campId==='" + C + "'&&normCode_(p.num)==='" + n + "'}).map(function(p){return [p.p1,p.p2,p.value].join('/')}).join()");
  const live = (n) => ev("readAll_(SH.ROUTES).filter(function(r){return r.campId==='" + C + "'&&splitCode_(r.code).g1==='" + n + "'&&str_(r.status)!==RST.OFF}).map(function(r){return r.code}).join()");

  // 1 지난 날짜 이관: 그 뒤에 따로 옮긴 기사는 지금 노선 그대로 · 그 사이 날짜만 새 번호
  let d = of(nums[0]), r = await sv(d, '2026-12-15', '303A'); r = await mv(nums[0], '822', '2026-12-10');
  const g = [await at(d, '2026-12-09'), await at(d, '2026-12-12'), await at(d, '2026-12-16'), await at(d, '2026-12-28')];
  ok('1 지난 날짜 이관이 그 뒤 따로 옮긴 노선을 안 지움', r.ok && g.join() === [d.b, '822' + d.b.slice(3), '303A', '303A'].join(), { g, m: r.msg });
  // 2 같은 번호를 더 뒤에 옮기는 이관이 있으면 막음
  const m1 = await mv(nums[1], '831', '2026-12-30'), m2 = await mv(nums[1], '500', '2026-12-26');
  ok('2 뒤 날짜 이관이 있으면 먼저 취소하라고 함', m1.ok && !m2.ok && /12\/30/.test(m2.msg), { m1: m1.msg, m2: m2.msg || m2.ok });
  // 3 취소하면 복사한 단가 · 노선이 안 남고, 다음 이관은 그 노선의 단가를 씀
  const camp = await ev("rcCampNames_()['" + C + "']");
  await ev("(function(){var t=nowText_();appendObjs_(SH.PRICES,[['" + nums[1] + "','7777'],['" + nums[2] + "','8888']].map(function(x){return {id:newRid_('P'),campId:'" + C + "',campName:'" + camp + "',num:x[0],level:'구분1',value:'A',p2:x[1],createdAt:t,updatedAt:t}}));bumpMaster_();return 1})()");
  await ca('adm_rcCancel', m1.moveId); const p0 = [await pr('831'), await live('831')];
  const m3 = await mv(nums[1], '832', '2026-12-30'), p1 = await pr('832'); await ca('adm_rcCancel', m3.moveId); const p2 = await pr('832');
  const m4 = await mv(nums[2], '832', '2026-12-30'), p3 = await pr('832');
  ok('3 취소한 이관의 단가가 다음 이관에 안 쓰임', p0.join('') === '' && /7777/.test(p1) && p2 === '' && /8888/.test(p3) && !/7777/.test(p3), { p0, p1, p2, p3, m: m4.msg });
  // 4 같은 번호로 모으는 이관 둘을 등록한 차례로 취소 → 노선 · 단가 모두 없어짐
  const m5 = await mv(nums[1], '832', '2026-12-30'); await ca('adm_rcCancel', m4.moveId); const l1 = await live('832'); const c5 = await ca('adm_rcCancel', m5.moveId);
  ok('4 이관 둘을 다 취소하면 새 노선 · 단가가 안 남음', m5.ok && l1 && c5.ok && !(await live('832')) && !(await pr('832')), { l1, l2: await live('832'), p: await pr('832'), m: m5.msg || c5.msg });

  // 13~14 두 노선을 맡은 기사: 뒤 날짜 다른 캠프 이관을 먼저 · 앞 날짜 이관을 나중에 등록 · 취소하면 처음대로
  const C2 = L.find((x) => x.c !== C).c, mvc = (n, to, date, c) => ca('adm_rcMove', { fromCampId: C, fromNum: n, toNum: to, date, toCampId: c, copyPrice: false, backups: [] }, false);
  d = CL[CL.length - 1]; const own = await at(d, '2026-12-28'); await sv(d, '2026-12-25', nums[1] + 'A,' + nums[2] + 'B'); const h0 = await at(d, '2027-01-03');
  const w2 = await mvc(nums[2], '902', '2026-12-30', C2), w1 = await mvc(nums[1], '901', '2026-12-27', C), a13 = [await at(d, '2026-12-28'), await at(d, '2027-01-03')];
  await ca('adm_rcCancel', w1.moveId); const b13 = await at(d, '2027-01-03'); await ca('adm_rcCancel', w2.moveId);
  ok('13 앞 날짜 이관을 나중에 등록해도 뒤 날짜에 옛 번호로 안 돌아감', w1.ok && w2.ok && a13.join('|') === '901A,' + nums[2] + 'B|901A,902B' && b13 === nums[1] + 'A,902B' && await at(d, '2027-01-03') === h0, { a13, b13, h0, e: await at(d, '2027-01-03'), m: w1.msg || w2.msg });
  const w3 = await mvc(nums[1], '901', '2026-12-27', C2), w4 = await mvc(nums[2], '902', '2026-12-30', C2), a14 = await at(d, '2027-01-03'); await ca('adm_rcCancel', w4.moveId); await ca('adm_rcCancel', w3.moveId);
  ok('14 두 노선을 다른 날 새 캠프로 옮겨도 둘 다 새 번호 · 취소하면 처음대로', a14 === '901A,902B' && await at(d, '2027-01-03') === h0, { a14, e: await at(d, '2027-01-03'), m: w3.msg || w4.msg });

  // 15~18 재검토 (S989-13)
  { const t = await ev('todayText_()'), x1 = await mvc(nums[1], '841', '2026-12-30', C), q0 = await pr('841'); let x = x1.ok && (await ca('adm_rcMove', { fromCampId: C, fromNum: nums[1], toNum: '841', date: '2026-12-30', toCampId: C, copyPrice: true, backups: [] }, true)); await ca('adm_rcCancel', x1.moveId);
    const y1 = await mv(nums[1], '842', '2026-12-30'), y2 = await mv(nums[2], '842', t), p5 = await pr('842'); await ca('adm_rcCancel', y1.moveId);
    ok('15 이미 적용된 이관이 쓰는 단가는 남음', y1.ok && y2.ok && p5 && await pr('842') === p5, { p5, p6: await pr('842'), m: y1.msg || y2.msg }); }
  { const K = L.filter((x) => x.c === C2)[0], A1 = L.filter((x) => x.c === C2)[1]; const C3 = L.find((x) => x.c !== C && x.c !== C2).c, n1 = K.b.slice(0, 3), A2 = L.find((x) => x.c === C2 && x.b.slice(0, 3) !== n1), n2 = A2.b.slice(0, 3);
    const mz = (n, to, date, c) => ca('adm_rcMove', { fromCampId: C2, fromNum: n, toNum: to, date, toCampId: c, copyPrice: false, backups: [] }, false);
    const z1 = await mz(n1, n2, '2026-12-26', C3), b1 = await at(K, '2026-12-29'), z2 = await mz(n2, '500', '2026-12-28', C3), b2 = await at(K, '2026-12-29');
    ok('16 새 캠프에서 새로 받은 번호는 옛 캠프의 같은 번호 이관을 안 따라감', z1.ok && z2.ok && b1 === n2 + K.b.slice(3) && b2 === b1, { b1, b2, m: z1.msg || z2.msg }); await ca('adm_rcCancel', z2.moveId); await ca('adm_rcCancel', z1.moveId);
    await ca('adm_rcSave', { driverId: K.id, date: '2026-12-12', toCampId: C2, toRoute: n1 + 'D', force: true }); await ca('adm_rcSave', { driverId: K.id, date: '2026-12-15', toCampId: C2, toRoute: '305A', force: true });
    const z3 = await mz(n1, '877', '2026-12-10', C2), g = [await at(K, '2026-12-09'), await at(K, '2026-12-11'), await at(K, '2026-12-13'), await at(K, '2026-12-16')];
    ok('17 지난 날짜 이관: 그 사이 다른 글자를 맡은 기록도 새 번호', z3.ok && g.join() === [K.b, '877' + K.b.slice(3), '877D', '305A'].join(), { g, m: z3.msg }); }

  { await ev("(function(){var t=nowText_();appendObjs_(SH.PRICES,[['" + nums[1] + "','700'],['866','900']].map(function(x){return {id:newRid_('P'),campId:'" + C + "',campName:'" + camp + "',num:x[0],level:'구분2',value:'Z',p2:x[1],createdAt:t,updatedAt:t}}));bumpMaster_();return 1})()");
    const p = await ca('adm_rcMove', { fromCampId: C, fromNum: nums[1], toNum: '866', date: '2026-12-31', toCampId: C, copyPrice: true, backups: [] }, true);
    ok('19 새 번호 단가가 옛 번호와 다르면 미리보기에서 알림', p.ok && p.warnings.some((w) => /Z 고정 700 → 900/.test(w)), p.warnings || p.msg); }

  // 5~7 가불 상환 기록
  const G = (list, drv) => ev('stlAdvGot_(' + JSON.stringify(list) + ',' + JSON.stringify(drv) + ').map(function(x){return x.amt}).join()');
  ok('5 대표 확인용 정산서는 상환 기록 안 함', await G([{ row: 2, id: 'a', amt: 5 }], [{ id: 'a', net: 0, ceo: true }]) === '');
  ok('6 넘치게 적은 수기 상환', await G([{ row: 2, id: 'a', amt: 200, over: 100 }], [{ id: 'a', net: -50 }]) === '200' && await G([{ row: 2, id: 'a', amt: 200, over: 100 }], [{ id: 'a', net: -150 }]) === '150');
  ok('7 예전 규칙 그대로', await G([{ row: 2, id: 'a', amt: 200 }, { row: 3, id: 'b', amt: 70 }], [{ id: 'a', net: -50 }, { id: 'b', net: 10 }]) === '150,70');

  // 8~11 통장
  const B = (memo, amt, date, x) => ev('(function(){var c=' + JSON.stringify(Object.assign({ rules: {}, names: {}, nets: {}, payNets: {}, staff: {}, deposits: [] }, x)) + ";var r=bkClassify_({memo:'" + memo + "',io:'출금',amt:" + amt + ",date:'" + date + "'},c);return r.cat+' '+r.ref})()");
  const X = { names: { 김철수: ['k'] }, nets: { k: [{ month: '2026-10', id: 'k', name: '김철수', net: 1500000 }, { month: '2026-11', id: 'k', name: '김철수', net: 1500000 }] }, payNets: { 철수: [1500000] }, staff: { 철수: { pay: '1500000' } } };
  ok('8 직원 「철수」와 기사 「김철수」', /^기사 정산 /.test(await B('김철수', 1500000, '2026-12-15', X)), await B('김철수', 1500000, '2026-12-15', X));
  ok('9 두 달 실입금이 같으면 지급일이 가까운 달', /2026-11/.test(await B('김철수', 1500000, '2026-12-15', X)) && /2026-10/.test(await B('김철수', 1500000, '2026-11-15', X)));
  ok('10 「인건비철수」는 직원 급여 · 「인건비」는 이체', /^직원 급여/.test(await B('인건비철수', 1500000, '2026-12-15', X)) && /^내부 이체/.test(await B('인건비', 1500000, '2026-12-15', X)));
  ok('11 직원 이름만 적힌 월급은 그대로', /^직원 급여/.test(await B('철수', 1500000, '2026-12-15', X)));
  { const X2 = { names: { 이영희: ['a', 'b'] }, nets: { a: [{ month: '2026-10', id: 'a', name: '이영희', net: 1000000 }], b: [{ month: '2026-11', id: 'b', name: '이영희', net: 1000000 }] } };
    const st = await ev('(function(){var c=' + JSON.stringify(Object.assign({ rules: {}, payNets: {}, staff: {}, deposits: [] }, X2)) + ";return bkClassify_({memo:'이영희',io:'출금',amt:1000000,date:'2026-12-15'},c).status})()");
    ok('18 이름이 같은 두 기사가 같은 금액이면 확인 · 「유보금(인건비철수)」는 이체', st === '확인' && /^내부 이체/.test(await B('유보금(인건비철수)', 1500000, '2026-12-15', X)), st); }
  // 12 다른 캠프의 같은 번호를 받은 날
  const U = await ev("(function(){var J=[{status:PST.DONE,acceptedId:'z',date:'2026-12-28',campId:'c2',route:'201A'}];return [Object.keys(pmRecvUnits_('z','2026-12-28',J,'c1')).join(),Object.keys(pmRecvUnits_('z','2026-12-28',J,'c2')).join()]})()");
  ok('12 받은 품앗이는 그 캠프 것만', U.join('|') === '|201A', U);
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
