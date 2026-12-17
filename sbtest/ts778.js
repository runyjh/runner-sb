// (S778) 일~토 한 주 근무 경고 (사람 기준): schWeekOverCalc_ · adm_schWeekOver · 화면 코드
//  사용: node sbtest/ts778.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const ev = (src) => fresh().__sbEval(src);
KDate.__setClock(() => Date.parse('2026-12-17T19:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); ensureCompany_();");
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
// 임동준 기사 실제 칸 (12/13~1/9 · 이름만 바꿈)
const V = { '2026-12-13': '강서1 527B', '2026-12-14': '안양1 724ABCD', '2026-12-15': '안양1 724ABCD', '2026-12-16': '시흥1 306CD', '2026-12-17': '시흥1 306CD', '2026-12-18': '군포1 212AB', '2026-12-19': '휴무', '2026-12-20': '휴무', '2026-12-21': '서초1 410AB', '2026-12-22': '안양1 724ABCD', '2026-12-23': '시흥1 306CD', '2026-12-24': '시흥1 306CD', '2026-12-25': '군포1 212AB', '2026-12-26': '휴무', '2026-12-27': '강서1 527B', '2026-12-28': '안양1 208ABCD', '2026-12-29': '안양1 208ABCD', '2026-12-30': '시흥1 306CD', '2026-12-31': '시흥1 306CD', '2027-01-01': '군포1 212AB', '2027-01-02': 'F_삼성1 204ABC', '2027-01-03': '휴무', '2027-01-04': '서초1 410AB', '2027-01-05': '안양1 208ABCD', '2027-01-06': '시흥1 306CD', '2027-01-07': '시흥1 306CD', '2027-01-08': '군포1 212AB', '2027-01-09': '휴무' };
const calc = (cellsJs, warn, extra) => JSON.parse(ev(`(function () {
  var ds = []; for (var i = 0; i < 28; i++) ds.push(ymd_(addDays_(parseYmd_('2026-12-13'), i)));
  var mk = function (id, nm, login, subs) { return { id: id, name: nm, loginId: login, subIds: subs, status: ST.ACTIVE, campId: 'C1', camp: '강서1캠프', baseRoute: '', type: '백업', title: '' }; };
  var drivers = [mk('D1', '기사가', 'main01', ['sub01']), mk('D2', '기사나', 'main02', [])];
  ${extra || ''}
  var cells = ${cellsJs};
  var data = { camps: [{ id: 'C1', name: '강서1캠프', rot: '' }], routes: {}, drivers: drivers, dates: ds, issues: [], cells: cells,
    pmRows: Object.keys(cells).filter(function (k) { return /^PM/.test(k); }).map(function (k) { return { id: k, driverId: k.slice(2) }; }) };
  return JSON.stringify(schWeekOverCalc_(data, ${warn}));
})()`));
// 1) 실제 칸: 12/27~1/2 주 7일 → 경고 1건 (1/2 하루) · 이번 주 6일은 경고 아님 (기본 7)
let r = calc(`{ D1: ${JSON.stringify(V)} }`, 7);
t(r.items.length === 1 && r.items[0].sun === '2026-12-27' && r.items[0].n === 7 && r.items[0].hit.join() === '2027-01-02' && JSON.stringify(r.items[0].rows) === '{"2027-01-02":["D1"]}', '1 주 7일만 경고 · 그날 센 줄 ' + JSON.stringify(r.items));
// 2) 6일째부터 경고로 바꾸면: 12/13 주(6일) · 12/27 주(7일: 1/1 · 1/2)
r = calc(`{ D1: ${JSON.stringify(V)} }`, 6);
t(r.items.length === 2 && r.items[0].sun === '2026-12-13' && r.items[0].hit.join() === '2026-12-18' && r.items[1].hit.join() === '2027-01-01,2027-01-02', '2 6일째부터 ' + JSON.stringify(r.items.map((x) => [x.sun, x.n, x.hit])));
// 3) 품앗이로 받은 날도 사람 근무로 셈 (본인 줄 휴무 + 품앗이 줄) · 같은 날 두 줄이면 하루
r = calc(`{ D2: { '2026-12-20': '527B', '2026-12-21': '527B', '2026-12-22': '527B', '2026-12-23': '527B', '2026-12-24': '527B', '2026-12-25': '527B', '2026-12-26': '휴무' }, PMD2: { '2026-12-26': '인천7 919CD', '2026-12-25': '인천7 919D' } }`, 7);
t(r.items.length === 1 && r.items[0].driverId === 'D2' && r.items[0].n === 7 && r.items[0].hit.join() === '2026-12-26', '3 품앗이 포함 · 겹친 날 하루 ' + JSON.stringify(r.items));
// 4) 서브아이디 업무등록 칸 = 근무 · 서브 아이디여도 사람 기준이라 셈 · 추가 배정 줄(EX)도 같은 사람
r = calc(`{ D1: { '2026-12-20': '527B', '2026-12-21': '527B', '2026-12-22': '527B (sub01) 업무등록', '2026-12-23': '527B' }, 'EXD1@C2': { '2026-12-24': '919C', '2026-12-25': '919C', '2026-12-26': '919C' } }`, 7,
  "drivers.push(Object.assign({}, drivers[0], { id: 'EXD1@C2', mainId: 'D1', campId: 'C2', ex: true }));");
t(r.items.length === 1 && r.items[0].driverId === 'D1' && r.items[0].n === 7, '4 서브 칸 · 추가 배정 줄 ' + JSON.stringify(r.items));
// 5) 휴무 · 병가 · 미입차 · 빈 칸은 근무 아님
r = calc(`{ D2: { '2026-12-20': '527B', '2026-12-21': '병가', '2026-12-22': '527B', '2026-12-23': '미입차', '2026-12-24': '527B', '2026-12-25': '추가휴무', '2026-12-26': '527B' } }`, 6);
t(r.items.length === 0, '5 근무 아닌 칸 ' + JSON.stringify(r.items));
// 6) 서버 함수: 설정 없으면 7 · SCH_WEEK_WARN=6 이면 6 · 이상한 값은 7
t(ev('schWeekWarn_()') === 7, '6a 기본 7');
S.props.SCH_WEEK_WARN = '6'; t(ev('schWeekWarn_()') === 6, '6b 설정 6'); S.props.SCH_WEEK_WARN = '13'; t(ev('schWeekWarn_()') === 13, '6c 13 (S783-2: 31까지)'); S.props.SCH_WEEK_WARN = '99'; t(ev('schWeekWarn_()') === 7, '6c2 이상한 값 → 7'); S.props.SCH_WEEK_WARN = '6.5'; t(ev('schWeekWarn_()') === 7, '6d 정수 아님 → 7'); delete S.props.SCH_WEEK_WARN;
// 9) (S778 검토) EX 줄이 먼저 와도 서브 아이디는 본기사 것 · 명의 줄에 남은 칸도 그 근무자 근무 · 휴무 칸은 rows 에 없음
r = calc(`{ 'EXD1@C2': { '2026-12-20': '919C' }, D1: { '2026-12-21': '527B', '2026-12-22': '527B (sub01) 업무등록', '2026-12-23': '527B', '2026-12-24': '527B', '2026-12-25': '휴무' }, D9: { '2026-12-25': '528A', '2026-12-26': '528A' } }`, 7,
  "drivers.unshift(Object.assign({}, drivers[0], { id: 'EXD1@C2', mainId: 'D1', campId: 'C2', ex: true, subIds: [] })); drivers[1].alias = [{ id: 'D9', name: '명의', login: 'al9@x' }];");
t(r.items.length === 1 && r.items[0].driverId === 'D1' && r.items[0].n === 7 && JSON.stringify(r.items[0].rows) === '{"2026-12-26":["D9"]}', '9 EX 먼저 · 서브 · 명의 줄 ' + JSON.stringify(r.items));
// 10) (S783) 사람 기준 「연속 근무」: 주를 넘어 이어 셈 — 월~토 6일 + 일~금 6일(본 아이디) + 토요일 서브 = 13일 연속 (쿠팡 업로드는 되는 경우)
r = calc(`(function () { var o = {}; for (var i = 1; i <= 12; i++) o[ymd_(addDays_(parseYmd_('2026-12-13'), i))] = '527B'; o['2026-12-26'] = '527B (sub01) 업무등록'; return { D1: o }; })()`, 7);
t(r.items.length === 1 && r.items[0].s === '2026-12-14' && r.items[0].e === '2026-12-26' && r.items[0].n === 13 && r.items[0].hit.length === 7 && r.items[0].hit[0] === '2026-12-20' && r.items[0].cnt['2026-12-26'] === 13 && r.items[0].cnt['2026-12-20'] === 7 && r.items[0].sun === '2026-12-20' && !r.items[0].open, '10 13일 연속 (서브 날 포함) · 7일째부터 표시 · 그날 몇 일째 ' + JSON.stringify([r.items[0] && r.items[0].s, r.items[0] && r.items[0].e, r.items[0] && r.items[0].n, r.items[0] && r.items[0].hit]));
// 11) from(이번 주 일요일) 앞의 날은 세기만 하고 표시(hit)는 안 함 · 읽은 기간 첫날부터 이어지면 open
const calcF = (cellsJs, from) => JSON.parse(ev(`(function () {
  var ds = []; for (var i = 0; i < 28; i++) ds.push(ymd_(addDays_(parseYmd_('2026-12-13'), i)));
  var cells = ${cellsJs};
  var data = { camps: [], routes: {}, drivers: [{ id: 'D2', name: '기사나', loginId: 'main02', subIds: [], status: ST.ACTIVE, campId: 'C1', camp: '강서1캠프', baseRoute: '', type: '백업', title: '' }], dates: ds, issues: [], cells: cells, pmRows: [] };
  return JSON.stringify(schWeekOverCalc_(data, 7, '${from}'));
})()`));
r = calcF(`(function () { var o = {}; for (var i = 0; i <= 9; i++) o[ymd_(addDays_(parseYmd_('2026-12-13'), i))] = '527B'; return { D2: o }; })()`, '2026-12-20');
t(r.items.length === 1 && r.items[0].n === 10 && r.items[0].hit.join() === '2026-12-20,2026-12-21,2026-12-22' && r.items[0].cnt['2026-12-20'] === 8 && r.items[0].open === true, '11 앞 기간은 세기만 · 이번 주부터 표시 · open ' + JSON.stringify(r.items.map((x) => [x.n, x.hit, x.open])));
r = calcF(`(function () { var o = {}; for (var i = 0; i <= 6; i++) o[ymd_(addDays_(parseYmd_('2026-12-13'), i))] = '527B'; return { D2: o }; })()`, '2026-12-20');
t(r.items.length === 0, '11b 이번 주 앞에서 끝난 연속은 표시 없음');
// 12) 쉬는 날이 끼면 끊김: 6일 + 휴무 + 6일 = 경고 없음
r = calc(`(function () { var o = {}; for (var i = 0; i <= 12; i++) o[ymd_(addDays_(parseYmd_('2026-12-13'), i))] = i === 6 ? '휴무' : '527B'; return { D1: o }; })()`, 7);
t(r.items.length === 0, '12 6일 + 휴무 + 6일은 연속 아님');
// 7) 화면 코드 · 읽기 전용 목록
t(/const wkLbl = \(n\) => '연속 ' \+ n \+ '일'/.test(fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8')) && /연속 근무 ' \+ WK\.d\.warn \+ '일\+/.test(fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8')), '13 화면 글자: 연속 N일 · 연속 근무 7일+');
const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), C = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
t(/api\('adm_schWeekOver', 4\)/.test(A) && /id="sWk7"/.test(A) && /function wkPaint\(\)/.test(A) && /try \{ wkChip\(\); \}/.test(A) && /try \{ wkFresh\(\); \}/.test(A) && /\.sg td\.c\.wk7:not\(\.sel\)/.test(A), '7 화면: 칩 · 칸 표시 · 서버 부름');
t(/function adm_schWeekOver\(token, weeks\)/.test(C) && /const FS_READ_FNS = \['adm_schRunMarks', 'adm_schWeekOver'/.test(C), '8 서버 함수 · 읽기 전용 목록');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
