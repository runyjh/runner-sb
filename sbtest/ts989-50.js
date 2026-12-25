// (S989-50) 칸 저장: 막힌 대체 기사 칸(품앗이로 맡긴 날)을 저장된 것처럼 돌려주지 않고 알림 · 「410A [병가 대체]」 날도 입차한 라우트
//  사용: node sbtest/ts989-50.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
setc('P', d4, '출근'); setc('P', d5, '출근');
call('adm_schIssueSave', [tok, { id: '', driverId: D.P, date: d4, end: d4, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }]);
mk('V', '571A'); mk('U', '561A'); setc('U', d5, '휴무'); setc('V', d5, '휴무');
const run = () => { setc('P', d5, '출근');
  const r = call('adm_schCellApply', [tok, { row: D.P, date: d5, end: d5, old: '출근', value: '노쇼', issue: { result: '노쇼', kind: '차량고장', reason: 'r', sub: '업체백업', subWho: '기사V' }, alt: { id: D.V, value: '527AB' } }]);
  return { r, x: cell(D.V, d5), sent: (r.cells || []).filter((c) => c.row === D.V).map((c) => c.value).join() }; };
let q = run(); rep(q.r.ok && q.x === '527AB' && q.sent === '527AB' && !/저장하지 못/.test(q.r.warn), '1 안 막힌 날은 그대로 들어감', JSON.stringify([q.x, q.sent, q.r.warn]));
setc('P', d5, '출근'); setc('V', d5, '출근'); const id = post('V', d5); take('U', id); rep(cell(D.V, d5) === '휴무', '준비: V 가 그날을 품앗이로 맡김', cell(D.V, d5));
q = run(); rep(q.r.ok && q.x === '휴무' && !/527AB/.test(q.sent) && /대체 인원 칸 1개는 저장하지 못/.test(q.r.warn), '2 막힌 칸은 저장됐다고 하지 않고 알림', JSON.stringify([q.x, q.sent, q.r.warn]));
const ran = J("(function () { const t = todayText_(), k = schCellsOf_; rpfMyCells_ = function () { const c = {}; c[t] = '410A [병가 대체]'; c[schAddDays_(t, -1)] = '411A [노쇼]'; return { cells: c, camps: [] }; }; return rpfRanRoutes_('" + D.X + "', '강서1').routes.map(function (r) { return r.code + ':' + r.days; }).join(); })()");
rep(ran === '410A:1', '3 대신 뛴 날도 입차한 라우트 · 노쇼는 빼고', ran);
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
