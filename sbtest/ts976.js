// (S976) 대신 뛸 기사가 그날 「출근」이고 맡은 노선이 있으면 물어보고 바꿈 (그 노선이 비므로)
//  사용: node sbtest/ts976.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];


const b = J("driverById_('" + D.W + "').baseRoute"); setc('W', d4, '출근'); setc('W', d5, '휴무'); setc('P', d4, '출근'); setc('P', d5, '출근'); setc('X', d4, '출근');
const sv = (d, k, force) => call('adm_schIssueSave', [tok, { id: '', driverId: D.P, date: d, end: d, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '업체백업', subWho: D[k], force: !!force }]);
{ const r = sv(d4, 'W'); rep(r.need === 'confirm' && r.conflicts[0].current === '출근 (' + b + ')' && cell(D.W, d4) === '출근', '1 물어봄', JSON.stringify(r.conflicts)); }
{ const r = sv(d4, 'X'); rep(!r.need && cell(D.X, d4) === '527AB', '2 백업 기사의 출근은 바로', JSON.stringify(r.conflicts || '')); call('adm_schIssueDel', [tok, r.issue.id]); }
{ const r = sv(d5, 'W'); setc('P', DAYS[6], '출근'); setc('W', DAYS[6], '출근'); setc('P', DAYS[6], '노쇼'); rep(cell(D.W, d5) === '527AB' && cell(D.W, DAYS[6]) === '출근', '3 다음 날 노쇼로 적어도 그 기사 출근은 그대로', cell(D.W, DAYS[6])); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
