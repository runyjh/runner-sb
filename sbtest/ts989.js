// (S989) S980~S986 두 번째 검토에서 나온 것: 이관이 뒤 예약을 앞당긴 뒤 취소 · 고친 예약을 다른 이관이 갈음한 뒤 취소 · 한 번에 저장한 칸의 캠프 · 월급 분류
//  사용: node sbtest/ts989.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  let now = Date.parse('2026-12-24T10:00:00+09:00'); KD.__setClock(() => now);
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,b:o.baseRoute,c:o.schCampId}})");
  const C = L[0].c, nums = [...new Set(L.filter((x) => x.c === C).map((x) => x.b.slice(0, 3)))];
  const sv = (x, date, r, c) => ca('adm_rcSave', { driverId: x.id, date, toCampId: c || x.c, toRoute: r, force: true });
  const mv = (n, to, date) => ca('adm_rcMove', { fromCampId: C, fromNum: n, toNum: to, date, toCampId: C, copyPrice: true, backups: [] }, false);
  const rt = (d) => ev("rcRows_().filter(function(c){return c.driverId==='" + d.id + "'&&c.kind===RCK.DRV&&c.status===RCS.WAIT}).map(function(c){return c.date+' '+c.toRoute}).sort().join(' | ')");
  const mvs = () => ev("rcRows_().filter(function(c){return c.kind===RCK.MOVE&&c.status===RCS.WAIT}).map(function(c){return c.id})");
  const undoAll = async () => { for (let i = 0; i < 4; i++) for (const id of await mvs()) await ca('adm_rcCancel', id); }; // 먼저 등록한 것부터

  // 1 이관이 만들 노선과 같은 예약이 뒤에 있음
  let d = L.find((x) => x.c === C && x.b.slice(0, 3) === nums[0]), a0, r;
  await sv(d, '2026-12-30', '811' + d.b.slice(3)); a0 = await rt(d);
  r = await mv(nums[0], '811', '2026-12-26'); const mid = await rt(d); await undoAll();
  ok('1 이관을 취소하면 뒤 예약이 원래 날짜로', r.ok && await rt(d) === a0, { a0, mid, a1: await rt(d), m: r.msg });

  // 2 y 가 고친 예약을 x 가 같은 날 갈음 → y 부터 취소해도 x 를 먼저 취소하라고 함 · 다 취소하면 처음대로
  d = L.find((x) => x.c === C && x.b.slice(0, 3) === nums[1]); const two = nums[2] + 'D,' + d.b;
  await sv(d, '2026-12-28', two); a0 = await rt(d);
  r = await mv(nums[1], '822', '2026-12-25'); const r2 = await mv(nums[2], '821', '2026-12-28'); const mid2 = await rt(d); await undoAll();
  ok('2 이관 둘을 등록한 차례로 취소해도 예약이 처음대로', r.ok && r2.ok && await rt(d) === a0 && !(await mvs()).length, { a0, mid2, a1: await rt(d), m: r.msg, m2: r2.msg });

  // 5 이관 적용일 뒤로 잡아 둔 예약의 옛 번호도 새 번호로
  ok('5 뒤 예약의 옛 번호도 바뀜', /2026-12-28 821D,822/.test(mid2), mid2);
  // 3 한 번에 저장: 앞 칸에서 캠프를 옮기고 뒤 칸에는 캠프를 안 적음
  const camps = await ev("rcCampNames_()"), C2 = L.find((x) => x.c !== C).c; d = L.filter((x) => x.c === C)[9]; await ca('adm_schWeek', '2026-12-27');
  const cur = await ev("schCellsOf_('" + d.id + "',['2026-12-28','2026-12-30'])");
  r = await ca('adm_schSave', [{ row: d.id, date: '2026-12-30', value: '노선변경 312B', old: cur['2026-12-30'] || '' }, { row: d.id, date: '2026-12-28', value: '노선변경 ' + camps[C2] + ' 311A', old: cur['2026-12-28'] || '' }]);
  const T = await ev("rcRows_().filter(function(c){return c.driverId==='" + d.id + "'&&c.status===RCS.WAIT}).map(function(c){return c.date+' '+c.toCampId+' '+c.toRoute}).sort()");
  ok('3 뒤 칸은 앞 칸에서 옮긴 캠프로', T.join() === ['2026-12-28 ' + C2 + ' 311A', '2026-12-30 ' + C2 + ' 312B'].join(), { T, C2, r: r.msg || r.routeWarn });

  // 4 직원 탭 월급과 같은 돈은 예전에 고른 분류보다 먼저
  const cl = (amt) => ev("(function(){var c={rules:{},names:{},nets:{},payNets:{},staff:{'박매니저':{pay:'2000000',taxRate:'3.3'}},deposits:[]};c.rules[bkNorm_('박매니저')]={cat:'운영비',refName:''};return bkClassify_({memo:'박매니저',io:'출금',amt:" + amt + ",date:'2026-12-10'},c).cat})()");
  const net = await ev("2000000-stlWht_(2000000,'3.3')");
  ok('4 월급 실지급과 같으면 직원 급여', await cl(net) === '직원 급여' && await cl(50000) === '운영비', [net, await cl(net), await cl(50000)]);
  // 8 은 sim-move 씨앗 14 (다시 맞추기로 두 번 바뀐 맡긴 기록)
  // 6 이관을 등록한 뒤 옛 번호로 넣은 예약: 알려 주고 · 「다시 맞추기」가 새 번호로 · 취소하면 처음대로
  d = L.filter((x) => x.c === C)[10]; r = await mv(nums[1], '831', '2027-01-04');
  const s1 = await sv(d, '2027-01-06', nums[1] + 'E'); a0 = await rt(d);
  ok('6 옮겨 갈 번호로 예약하면 알림', s1.ok && s1.warnings.some((w) => /01\/04부터 .*831로 바뀝니다/.test(w)), s1.warnings || s1.msg);
  const dr = await ca('adm_rcMoveFix', true); await ca('adm_rcMoveFix', false); const m6 = await rt(d); await undoAll();
  ok('7 다시 맞추기가 예약도 바꾸고 · 이관을 취소하면 처음대로', /831E/.test(m6) && dr.moves.some((x) => x.drivers.some((y) => /예약/.test(y.name))) && await rt(d) === a0, { a0, m6, a1: await rt(d) });
  // 9 이관을 등록한 뒤 그 노선을 다른 기사에게 넘김 → 넘긴 기사는 새 번호로 안 돌아가고 받은 기사가 새 번호로 · 넘긴 것을 취소하면 처음대로
  const at = (x, t) => ev("rcHome_(driverById_('" + x.id + "'),'" + t + "').baseRoute"), A = L.find((x) => x.c === C && x.b.slice(0, 3) === nums[3]), B = L.filter((x) => x.c === C && x.b.slice(0, 3) !== nums[3])[12];
  r = await mv(nums[3], '841', '2027-01-08'); const h0 = [await at(A, '2027-01-09'), await at(B, '2027-01-09')];
  const q1 = await sv(A, '2027-01-02', '901A'), q2 = await sv(B, '2027-01-02', A.b), h1 = [await at(A, '2027-01-09'), await at(B, '2027-01-09')];
  ok('9 넘긴 기사 · 받은 기사 모두 맞음', h1.join() === '901A,841' + A.b.slice(3) && q1.warnings.concat(q2.warnings).filter((w) => /이관 때/.test(w)).length === 2, { h0, h1, w: q1.warnings.concat(q2.warnings) });
  await ca('adm_rcCancel', q1.change.id); await ca('adm_rcCancel', q2.change.id); const h2 = [await at(A, '2027-01-09'), await at(B, '2027-01-09')];
  ok('10 넘긴 예약을 취소하면 처음대로', h2.join() === h0.join(), { h0, h2 });
  // 11 앞 칸이 다른 사람이 먼저 고쳐 충돌로 빠지면 뒤 칸은 지금 캠프로
  d = L.filter((x) => x.c === C)[14]; const cu = await ev("schCellsOf_('" + d.id + "',['2026-12-28','2026-12-30'])");
  r = await ca('adm_schSave', [{ row: d.id, date: '2026-12-28', value: '노선변경 ' + camps[C2] + ' 311A', old: '옛 값' }, { row: d.id, date: '2026-12-30', value: '노선변경 312B', old: cu['2026-12-30'] || '' }]);
  const T2 = await ev("rcRows_().filter(function(c){return c.driverId==='" + d.id + "'&&c.status===RCS.WAIT}).map(function(c){return c.date+' '+c.toCampId})");
  ok('11 앞 칸이 빠지면 뒤 칸은 지금 캠프', T2.join() === '2026-12-30 ' + C, { T2, C, C2 });
  // 12 회전까지 적은 노선 (받은 품앗이 물량조율 · 같은 아이디 협업 나누기가 씀)
  const U = await ev("[pmUnits_('201AB(D1,D2),305C (F3)'),pmUnits_('201AB'),pmUnits_('201A 분당')]");
  ok('12 회전을 적은 노선도 코드로 읽음', JSON.stringify(U) === '[["201A","201B","305C"],["201A","201B"],["201A","분당"]]', U);
  // 13 같은 날 이관이 둘일 때 그 두 노선을 함께 넘겨받음 · 일부만 남김 · 번호 밀기
  await undoAll(); const CL = L.filter((x) => x.c === C), X = CL.filter((x) => ![0, 1].some((i) => x.b.slice(0, 3) === nums[nums.length - 1 - i])).pop(), Y = CL[CL.length - 2], nm = nums.slice().reverse();
  const m1 = await mv(nm[0], '851', '2027-01-08'), m2 = await mv(nm[1], '852', '2027-01-08');
  const sx = await sv(X, '2027-01-02', nm[0] + 'E,' + nm[1] + 'F'), a1 = await at(X, '2027-01-09'); await sv(X, '2027-01-04', nm[1] + 'F'); const a2 = await at(X, '2027-01-09');
  ok('13 같은 날 이관 둘을 다 따라감 · 한 노선만 남기면 그것만', a1 === '851E,852F' && a2 === '852F', { a1, a2, m: m1.ok && m2.ok && sx.ok });
  await ca('adm_rcCancel', m2.moveId); ok('14 이관 하나를 취소하면 정지된 번호가 예약에 안 남음', await at(X, '2027-01-09') === nm[1] + 'F', await at(X, '2027-01-09'));
  await undoAll(); await mv(nm[2], '899', '2027-01-08'); await mv(nm[3], nm[2], '2027-01-08'); const sy = await sv(Y, '2027-01-02', nm[2] + 'E');
  ok('15 같은 날 번호를 차례로 밀어도 넘겨받은 노선은 옛 번호의 새 번호로', await at(Y, '2027-01-09') === '899E' && !sy.warnings.some((w) => /부터 .*바뀝니다\. 새 번호로/.test(w)), { r: await at(Y, '2027-01-09'), w: sy.warnings });
  await undoAll();
  // 16 번호가 오늘 다시 쓰이기 시작했으면(이미 적용된 이관) 그 번호를 새로 맡은 기사는 옛 이관을 안 따라감 (S989-9)
  const today = await ev('todayText_()'), Q = CL.filter((x) => ![0, 1].some((i) => x.b.slice(0, 3) === nm[i]))[0];
  await mv(nm[0], '861', '2027-01-08'); await mv(nm[1], nm[0], today); await sv(Q, '2027-01-02', nm[0] + 'AB'); const a16 = await at(Q, '2027-01-09');
  ok('16 이미 적용된 이관으로 다시 쓰는 번호', a16 === nm[0] + 'AB', a16);
  await undoAll();
  // 17 이관이 갈음한 직접 예약을 취소한 뒤 다시 노선을 바꿔도 이관을 따라감 (S989-9)
  const Z = CL.filter((x) => x !== Q && ![2, 3].some((i) => x.b.slice(0, 3) === nm[i]))[0]; await sv(Z, '2027-01-08', nm[2] + 'A'); await mv(nm[2], '871', '2027-01-08'); await mv(nm[3], '872', '2027-01-08');
  for (const id of await ev("rcRows_().filter(function(c){return c.driverId==='" + Z.id + "'&&c.status===RCS.WAIT}).map(function(c){return c.id})")) await ca('adm_rcCancel', id);
  await sv(Z, '2027-01-02', nm[3] + 'B'); const a17 = await at(Z, '2027-01-09'); ok('17 취소한 뒤 바꾼 노선도 이관을 따라감', a17 === '872B', a17);
  console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
