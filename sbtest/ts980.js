// (S980) 6차 검토: 돌고 도는 이관 취소 · 회전이 겹치는 이슈 되돌리기 · 기사 예약을 끈 이관끼리
//  사용: node sbtest/ts980.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];


const MV = (c, n, to, d, c2) => { clock('2026-11-20T10:' + (40 + (MV.n = (MV.n || 0) + 1)) + ':00'); return mv(c, n, to, d, c2); };

const office = (d, rt, c) => call('adm_pmCreate', [tok, { posterId: 'RUNNER', date: d, kind: '야간', campId: c || C1, route: rt, price: 1100, time: '20:00', pay: '러너 정산서', okLow: true }]);
const last = () => J("(function () { const L = pmData_().jobs.slice().sort(function (a, b) { return a._row - b._row; }); return L[L.length - 1].id; })()");

let nn = 0; const M2 = (c, n, to, d, c2) => { clock('2026-11-20T11:' + (10 + ++nn) + ':00'); return mv(c, n, to, d, c2); };
const wr = (id, o) => ev("(function () { writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + id + "'), " + JSON.stringify(o) + "); pmTouch_(); return 1; })()");

// 1 101→102→103→101 : 나중 것부터 셋 다 취소
mk('G', '571A'); { setc('G', d5, '571A'); const L = [M2(C1, '571', '671', d2), M2(C1, '671', '771', d2), M2(C1, '771', '571', d2)], a = L.map((x) => x.ok), msg = []; const tryAll = () => L.map((x) => { const y = cancelMv(x); msg.push(y.ok ? 'ok' : y.msg); return y.ok; }); tryAll(); tryAll(); tryAll(); const left = J("rcRows_(true).filter(function (c) { return c.kind === RCK.MOVE && c.status === RCS.WAIT; }).length"); rep(left === 0 && cell(D.G, d5) === '571A', '1 모두 취소됨', JSON.stringify([a, left, cell(D.G, d5), msg[0]])); }
// 2 회전이 겹치는 이슈 cut 을 그대로 되돌림
mk('S', '551A,552A'); { const id = post('S', d4); wr(id, { rot: '551A(D1,D2),552A(D2,F3)' }); take('Y', id); call('adm_schIssueSave', [tok, { id: '', driverId: D.Y, date: d4, end: d4, result: '물량조율', cut: '552A(D2,F3)', kind: '물량조율', reason: 'r', pmJob: id }]); const cut = () => J("schIssues_().filter(function (x) { return x.pm && x.pm.j === '" + id + "'; }).map(function (x) { return x.cut; })[0]");
  const c0 = cut(), a = M2(C1, '551', '552', d2), y = cancelMv(a); rep(y.ok && c0 === '552A(D2,F3)' && cut() === c0, '2 이슈 회전 그대로', [c0, cut()].join(' → ')); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
