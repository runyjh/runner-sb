// (S986) S980~S984 검토에서 나온 것: 노선 변경 예약이 이어져 있을 때 지난 날 · 같은 날 둘 · 거꾸로 저장 · 이관 둘이 같은 예약을 바꾼 뒤 취소
//  사용: node sbtest/ts986.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  let now = Date.parse('2026-12-24T10:00:00+09:00'); KD.__setClock(() => now);
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,b:o.baseRoute,c:o.schCampId}})");
  const home = (x, ds) => ev("(function(){var o=driverById_('" + x.id + "');return " + JSON.stringify(ds) + ".map(function(t){return rcHome_(o,t).baseRoute})})()");
  const sv = (x, date, r, force) => ca('adm_rcSave', { driverId: x.id, date, toCampId: x.c, toRoute: r, force });
  let d = L[0], h, r;
  await sv(d, '2026-12-28', '311A'); await sv(d, '2027-01-02', '312B'); r = await sv(d, '2026-12-22', '311A');
  h = await home(d, ['2026-12-20', '2026-12-22', '2026-12-24', '2027-01-03']); ok('1 뒤에 다른 예약이 있어도 지난 날은 원래 노선', r.ok && h.join() === [d.b, '311A', '311A', '312B'].join(), h);
  d = L[1]; await sv(d, '2026-12-28', '311A'); await sv(d, '2027-01-02', '312B');
  const id1 = await ev("rcRows_().filter(function(c){return c.driverId==='" + d.id + "'&&c.date==='2026-12-28'})[0].id"); await ca('adm_rcCancel', id1);
  h = await home(d, ['2026-12-20', '2026-12-24', '2026-12-30']); ok('2 앞 예약을 취소해도 지난 날은 원래 노선', h.join() === [d.b, d.b, d.b].join(), h);
  d = L[2]; await sv(d, '2027-01-01', '311A'); await sv(d, '2026-12-22', '312B'); r = await sv(d, '2026-12-22', '311A', true);
  h = await home(d, ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24']); ok('3 같은 날 다시 고치면 새 것', r.ok && h.join() === [d.b, '311A', '311A', '311A'].join(), h);
  d = L[3]; await ca('adm_schWeek', '2026-12-20');
  const cur = await ev("schCellsOf_('" + d.id + "',['2026-12-21','2026-12-23'])"); r = await ca('adm_schSave', [{ row: d.id, date: '2026-12-23', value: '노선변경 312B', old: cur['2026-12-23'] || '' }, { row: d.id, date: '2026-12-21', value: '노선변경 311A', old: cur['2026-12-21'] || '' }]);
  h = await home(d, ['2026-12-20', '2026-12-21', '2026-12-23', '2026-12-24']); ok('4 거꾸로 함께 저장해도 둘 다', r.ok && h.join() === [d.b, '311A', '312B', '312B'].join(), { h, r: (r.routeWarn || r.msg) });
  // 이관 둘이 같은 기사 예약(두 노선)을 차례로 바꾼 뒤 먼저 것부터 취소
  const nums = [...new Set(L.filter((x) => x.c === L[0].c).map((x) => x.b.slice(0, 3)))]; d = L[4]; const both = nums[0] + 'A,' + nums[1] + 'B';
  r = await sv(d, '2027-01-05', both);
  const mv = async (n, to) => (await ca('adm_rcMove', { fromCampId: L[0].c, fromNum: n, toNum: to, date: '2027-01-08', toCampId: L[0].c, copyPrice: true, backups: [] }, false));
  const m1 = await mv(nums[0], '801'), m2 = await mv(nums[1], '802');
  const rt = () => ev("rcRows_().filter(function(c){return c.driverId==='" + d.id + "'&&c.kind===RCK.DRV&&c.status===RCS.WAIT}).map(function(c){return c.date+' '+c.toRoute}).join(' | ')"), a0 = await rt();
  const ids = await ev("rcRows_().filter(function(c){return c.kind===RCK.MOVE&&c.status===RCS.WAIT}).map(function(c){return c.id})");
  const c1 = await ca('adm_rcCancel', ids[0]), c2 = await ca('adm_rcCancel', ids[1]); if (!c1.ok) await ca('adm_rcCancel', ids[0]);
  const a1 = await rt(); ok('5 이관 둘을 모두 취소하면 기사 예약이 처음대로', a1 === '2027-01-05 ' + await ev("normBaseRoute_('" + both + "')"), { a0, a1, m1: m1.msg, m2: m2.msg, c1: c1.msg, c2: c2.msg });
  process.exit(bad ? 1 : 0);
})();
