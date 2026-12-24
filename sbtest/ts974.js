// (S974) 노쇼 다음 날도 노쇼로 적었는데 대신 뛴 기사가 그날 다른 노선이면 그대로 두기 · 같은 날을 두 이슈가 기억한 채 이관 취소
//  사용: node sbtest/ts974.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];


[['530A', '530A', 2], ['휴무', '527AB', 1], ['출근', '527AB', 1]].forEach(([xv, want, n]) => { setc('X', d4, '휴무'); setc('X', d5, xv); setc('P', d4, '출근'); setc('P', d5, '출근');
  call('adm_schIssueSave', [tok, { id: '', driverId: D.P, date: d4, end: d4, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '업체백업', subWho: D.X, force: true }]); setc('P', d5, '노쇼');
  const L = J("schIssues_().map(function (x) { return [x.date, x.end, x.kind, x.sub].join('|'); })"); rep(cell(D.X, d4) === '527AB' && cell(D.X, d5) === want && L.length === n, '1 대신 뛴 기사의 다음 날이 「' + xv + '」', cell(D.X, d5) + ' ' + JSON.stringify(L));
  setc('P', d5, '출근'); rep(cell(D.X, d5) === xv, '1-2 되돌리면', cell(D.X, d5)); J('schIssues_()').forEach((x) => call('adm_schIssueDel', [tok, x.id])); });
// 2 Y 가 같은 날 두 이슈에 (자기 노쇼 · W 대신) — 이관을 취소하면 둘 다 옛 번호
{ setc('Y', d4, '561A'); mk('U', '561A'); const sv = (o) => call('adm_schIssueSave', [tok, Object.assign({ id: '', date: d4, end: d4, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }, o)]);
  sv({ driverId: D.W, sub: '업체백업', subWho: D.Y }); clock('2026-11-20T10:30:00'); setc('Y', d4, '561A'); sv({ driverId: D.Y }); const q = () => J("schIssues_().map(function (x) { return JSON.stringify(x.orig); })").join(' '), a = q(), r = mv(C1, '561', '661', d2), b = q(); cancelMv(r);
  rep(/661A/.test(b) && !/661A/.test(q()) && q() === a, '2 이관 취소하면 기억한 원래 칸도 모두 처음대로', b + ' → ' + q()); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
