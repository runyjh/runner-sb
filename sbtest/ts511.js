// (S511) 품앗이로 맡겨 둔 날(모집 중)에 사무실이 그 기사 칸을 미입차 · 노쇼 · 병가 · 용차로 바꾸면 그 일감을 닫음 (대표 2026-12-03 「제안대로」)
//  예전: 일감이 「모집 중」으로 남아 대신 뛸 기사를 넣은 뒤에도 지원 · 확정이 되어 같은 날 같은 노선에 두 사람이 잡힘
//  사용: node sbtest/ts511.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
s.ev("(function () { ['d1','d2','d3'].forEach(function (id, i) { var o = driverById_(id); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', baseRoute: (200 + i) + 'AB', qualNo: '123456789' }); forgetDriver_(o); }); pmPushSend_ = function () { return {}; }; return 1; })()");
const R = {}; s.J("adm_schWeek(" + T + ").drivers.map(function (d) { return [d.name, d.id]; })").forEach((x) => { R[x[0]] = x[1]; });
const cell = (name, date, v, old) => s.J("adm_schSave(" + T + ", [{ row: '" + R[name] + "', date: '" + date + "', value: '" + v + "', old: '" + (old || '') + "' }])");
const tk = (id) => s.ev("createSession_('" + id + "', false).token");
const give = (date) => s.J("api_pmGive('" + tk('d1') + "', { date: '" + date + "', codes: [], price: '1200' })");
const job = (id) => s.J("pmData_().jobs.filter(function (j) { return j.id === '" + id + "'; }).map(function (j) { return { st: j.status, acc: j.accepted }; })[0]");
const alerts = (id) => s.J("readAll_(SH.PALERT).filter(function (a) { return String(a.driverId) === '" + id + "'; }).map(function (a) { return String(a.title) + ' ' + String(a.text); })");
// 1) 칸을 직접 미입차로
cell('기사0', '2026-12-05', '200AB'); cell('기사0', '2026-12-06', '200AB'); cell('기사0', '2026-12-07', '200AB'); cell('기사0', '2026-12-08', '200AB');
const g5 = give('2026-12-05'), g6 = give('2026-12-06'), g7 = give('2026-12-07'), g8 = give('2026-12-08');
ok(g5.ok && g6.ok && g7.ok && g8.ok && job(g5.ids[0]).st === PSTOPEN(), '0 일감 넷 모집 중');
function PSTOPEN() { return s.J("PST.OPEN"); }
s.J("api_pmApply('" + tk('d3') + "', '" + g5.ids[0] + "', '')");
const a0 = alerts('d3').length;
const r5 = cell('기사0', '2026-12-05', '미입차', '200AB');
ok(r5.ok === true && (r5.pmClosed || []).length === 1 && r5.pmClosed[0].date === '2026-12-05' && r5.pmClosed[0].route === '200AB', '1 미입차로 바꾸면 저장 결과에 닫은 일감 한 줄 (' + JSON.stringify(r5.pmClosed) + ')');
ok(job(g5.ids[0]).st === s.J("PST.CLOSED"), '2 그 일감은 마감 (' + job(g5.ids[0]).st + ')');
ok(alerts('d3').length === a0 + 1 && alerts('d1').length >= 1, '3 지원한 기사 · 맡긴 기사에게 마감 알림 (' + alerts('d3').slice(-1)[0] + ')');
const ap = s.J("api_pmApply('" + tk('d2') + "', '" + g5.ids[0] + "', '')");
ok(ap.ok === false, '4 닫힌 일감에는 더 지원할 수 없음 → 같은 노선에 두 사람이 잡히지 않음 (' + (ap.msg || '') + ')');
ok(job(g6.ids[0]).st === PSTOPEN() && job(g7.ids[0]).st === PSTOPEN(), '5 다른 날의 일감은 그대로 모집 중');
// 2) 용차 · 휴무
const r6 = cell('기사0', '2026-12-06', '용차 히어로', '200AB');
ok((r6.pmClosed || []).length === 1 && job(g6.ids[0]).st === s.J("PST.CLOSED"), '6 용차를 부른 날도 닫음');
const r7 = cell('기사0', '2026-12-07', '휴무', '200AB');
ok((r7.pmClosed || []).length === 0 && job(g7.ids[0]).st === PSTOPEN(), '7 휴무 · 휴가로 바꾼 날은 그대로 (대신 뛸 사람을 품앗이로 찾는 중일 수 있음)');
// 3) 이슈 관리에서 미입차 등록 (이슈가 칸을 바꾸는 길)
const is = s.J("adm_schIssueSave(" + T + ", { id: '', date: '2026-12-08', driverId: 'd1', kind: '차량고장', reason: '시험', result: '미입차', force: true })");
ok(is.ok === true && job(g8.ids[0]).st === s.J("PST.CLOSED") && (is.pmClosed || []).length === 1, '8 이슈 관리에서 미입차를 등록해도 닫고 결과에 알림 (' + JSON.stringify(is.pmClosed) + (is.msg || '') + ')');
// 4) 확정된 일감 · 남의 일감은 건드리지 않음
cell('기사1', '2026-12-09', '201AB'); cell('기사0', '2026-12-09', '200AB');
const h9 = s.J("api_pmGive('" + tk('d2') + "', { date: '2026-12-09', codes: [], price: '1200' })");
const r9 = cell('기사0', '2026-12-09', '병가', '200AB');
ok(h9.ok && (r9.pmClosed || []).length === 0 && job(h9.ids[0]).st === PSTOPEN(), '9 다른 기사가 올린 일감은 그대로');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok((A.match(/품앗이 모집 중이던 일감 ' \+ r\.pmClosed\.length \+ '건을 닫았습니다/g) || []).length === 2, '10 화면: 기사스케줄 저장 · 이슈 저장 뒤 사무실에 한 줄 알림');
ok.end();
