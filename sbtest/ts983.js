// (S983) 지난 날짜부터 바뀐 것으로 고치기: 그 뒤에 적용된 기록이 있으면 물어보고 지움 · 예약을 지난 날짜로 앞당기면 바로 적용
//  사용: node sbtest/ts983.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-24T10:00:00+09:00'));
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,b:o.baseRoute,c:o.schCampId}})");
  const C = [...new Set(L.map((d) => d.c))], d = L[0], e = L[1], o = C.find((c) => c !== d.c);
  const home = (x, ds) => ev("(function(){var o=driverById_('" + x.id + "');return " + JSON.stringify(ds) + ".map(function(t){return rcHome_(o,t).baseRoute})})()");
  const sv = (x, date, c, r, force) => ca('adm_rcSave', { driverId: x.id, date, toCampId: c, toRoute: r, force });
  ok('0 12/20 변경', (await sv(d, '2026-12-20', o, '311A')).ok);
  let r = await sv(d, '2026-12-18', d.c, '312B'); ok('1 뒤에 바뀐 기록이 있으면 물어봄', !r.ok && r.need === 'merge' && /12-20/.test(r.msg), r);
  ok('2 묻기만 하고 안 바뀜', (await home(d, ['2026-12-17', '2026-12-19', '2026-12-21', '2026-12-24'])).join() === [d.b, d.b, '311A', '311A'].join());
  r = await sv(d, '2026-12-18', d.c, '312B', true);
  let h = await home(d, ['2026-12-17', '2026-12-18', '2026-12-21', '2026-12-23', '2026-12-24']); ok('3 12/18부터 끝까지 새 노선', r.ok && h.join() === [d.b, '312B', '312B', '312B', '312B'].join(), h);
  await sv(e, '2026-12-28', e.c, '313C'); r = await sv(e, '2026-12-22', e.c, '313C');
  ok('4 예약을 지난 날짜로 앞당기면 기사 정보도 바로', r.ok && r.dup && (await ev("driverById_('" + e.id + "').baseRoute")) === '313C', r);
  const f = L.find((x) => x !== d && x !== e && x.c === e.c && x.b !== '315B');
  await sv(f, '2027-01-03', f.c, '316C'); await ev("(function(){writeFields_(SH.DRIVERS,driverById_('" + f.id + "')._row,{baseRoute:'315B'});return 1})()"); // 예약한 뒤 기사 정보에서 기본노선을 직접 고침
  r = await sv(f, '2026-12-22', f.c, '316C'); h = await home(f, ['2026-12-20', '2026-12-21', '2026-12-22']);
  ok('5 (S984) 예약을 앞당겨도 그 앞 날짜는 직전 노선', r.ok && h.join() === ['315B', '315B', '316C'].join(), { h, r });
  process.exit(bad ? 1 : 0);
})();
