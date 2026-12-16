// (S731) 같은 아이디 7일 연속 (주를 넘어가도 · 아이디별 · 서브 · 품앗이 자동 넘김) + 신규입차 Commit 아이디별 (서브 줄 · 주의 · 안 쓰는 서브)
//  사용: node sbtest/ts731.js <runner-allinone 폴더>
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
KDate.__setClock(() => Date.parse('2026-12-16T09:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); ensureCompany_();");
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
// 2주: 12/13(일) ~ 12/26(토)
const DATA = (cellsJs) => `(function () {
  var ds = []; for (var i = 0; i < 14; i++) ds.push(ymd_(addDays_(parseYmd_('2026-12-13'), i)));
  var mk = function (id, nm, login, subs, br) { return { id: id, name: nm, loginId: login, subIds: subs, status: ST.ACTIVE, campId: 'C2', camp: '강서1캠프', baseRoute: br, type: '고정', title: '' }; };
  var on = function (from, to, v) { var o = {}; ds.forEach(function (d) { if (d >= from && d <= to) o[d] = v || '출근'; }); return o; };
  var cells = ${cellsJs};
  return { camps: [{ id: 'C1', name: '인천7캠프', rot: '' }, { id: 'C2', name: '강서1캠프', rot: '' }], routes: { C1: ['919C', '919D'], C2: ['527B', '528A', '529A'] },
    drivers: [mk('D1', '기사가', 'main01', ['sub01'], '527B'), mk('D2', '기사나', 'main02', [], '528A'), mk('D3', '기사다', 'main03', ['sub03'], '529A')],
    dates: ds, issues: [], cells: cells, pmRows: Object.keys(cells).filter(function (k) { return /^PM/.test(k); }).map(function (k) { return { id: k, driverId: k.slice(2) }; }) };
})()`;
const run = (cellsJs, target, pre) => JSON.parse(ev(`(function () { var r = schBuildUpload_(${DATA(cellsJs)}, { bizNo: '1', wave: 'WAVE1', target: '${target || '2026-12-13'}', maxDays: 6${pre ? ', preCells: ' + pre : ''} });
  return JSON.stringify({ rows: [].concat.apply([], r.weeks), over7: r.over7, sub: r.subMoved }); })()`));
const idOn = (r, d, re) => r.rows.filter((x) => x[0] === d && re.test(x[7])).map((x) => x[4]);

// 1) 주를 넘어가는 7일 연속: 수~토 4일 + 일~화 3일 (예전 일~토 셈으로는 못 잡음)
let r = run(`{ D2: on('2026-12-16', '2026-12-22') }`);
t(r.over7.length === 1 && r.over7[0][4] === 'main02' && r.over7[0][5] === '7일 연속' && r.over7[0][7] === '12/16~12/22', '1 수~화 7일 연속 (주를 넘어감) → 「7일 연속」 ' + JSON.stringify(r.over7.map((x) => [x[0], x[4], x[7]])));
// 2) 6일 연속 → 경고 없음
r = run(`{ D2: on('2026-12-16', '2026-12-21') }`);
t(!r.over7.length, '2 6일 연속은 그대로');
// 3) 연속 끝날이 품앗이 · 서브아이디 있음 → 그날은 서브아이디로, 경고 없음
r = run(`{ D1: on('2026-12-16', '2026-12-21'), PMD1: { '2026-12-22': '인천7 919CD' } }`);
t(!r.over7.length && idOn(r, '2026-12-22', /919/).join() === 'sub01' && r.sub.length === 1 && r.sub[0][2] === 'main01', '3 7일째 품앗이 → 서브아이디 sub01 ' + JSON.stringify(r.sub));
// 4) 품앗이가 연속 가운데 (늦은 날부터) · 서브로 옮기면 연속이 끊김
r = run(`{ D1: (function () { var o = on('2026-12-15', '2026-12-22'); delete o['2026-12-18']; return o; })(), PMD1: { '2026-12-18': '인천7 919CD' } }`);
t(!r.over7.length && idOn(r, '2026-12-18', /919/).join() === 'sub01', '4 연속 가운데 품앗이 날을 서브로 → 연속 8일이 끊김');
// 5) 서브아이디 따로: '(sub03) 업무등록' 7일 연속 → sub03 경고 · 메인은 따로
r = run(`{ D3: on('2026-12-14', '2026-12-20', '529A (sub03) 업무등록') }`);
t(r.over7.some((x) => x[4] === 'sub03') && !r.over7.some((x) => x[4] === 'main03'), '5 서브아이디 7일 연속도 따로 잡음');
// 6) 메인 4일 + 서브 3일 → 아이디가 달라 연속 아님
r = run(`{ D3: (function () { var o = on('2026-12-14', '2026-12-17'); ['2026-12-18', '2026-12-19', '2026-12-20'].forEach(function (d) { o[d] = '529A (sub03) 업무등록'; }); return o; })() }`);
t(!r.over7.length, '6 메인 4일 + 서브 3일 = 아이디가 달라 괜찮음');
// 7) 보는 기간 앞(지난주 수~토)에 이미 일한 날도 이어서 셈
r = run(`{ D2: on('2026-12-13', '2026-12-15') }`, '2026-12-13', `{ D2: { '2026-12-09': '출근', '2026-12-10': '출근', '2026-12-11': '출근', '2026-12-12': '출근' } }`);
t(r.over7.length === 1 && r.over7[0][4] === 'main02' && r.over7[0][7] === '12/09~12/15' && r.over7[0][0] === '2026-12-13', '7 지난주 수~토 + 일~화 = 7일 연속 (앞 기간 칸 읽음) ' + JSON.stringify(r.over7.map((x) => [x[0], x[7]])));
// 8) 서브도 그날 7일 연속이 되면 옮기지 않고 경고
r = run(`{ D1: (function () { var o = on('2026-12-16', '2026-12-21'); ['2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20','2026-12-21'].forEach(function (d) { o[d] = '527B'; }); return o; })(), D3: on('2026-12-16', '2026-12-21', '529A (sub01) 업무등록'), PMD1: { '2026-12-22': '인천7 919CD' } }`);
t(r.over7.some((x) => x[4] === 'main01') && idOn(r, '2026-12-22', /919/).join() === 'main01', '8 서브도 꽉 차면(6일 연속) 옮기지 않고 경고');
// 9) 고칠 수 없는 지난 연속(target 전)만 있으면 경고 없음
r = run(`{ D2: on('2026-12-13', '2026-12-19') }`, '2026-12-20');
t(!r.over7.length, '9 이미 지난 연속(올리는 날 전)만이면 경고 줄 없음');

// ── 신규입차 Commit 아이디별 (오늘 12/16)
const CM = (cellsJs, drv) => JSON.parse(ev(`(function () {
  var data = ${DATA(cellsJs)};
  data.dates = []; for (var i = -42; i <= 42; i++) data.dates.push(ymd_(addDays_(parseYmd_('2026-12-16'), i)));
  data.drivers.forEach(function (d) { d.campId = 'C2'; d.camp = '강서1캠프'; });
  schRead_ = function () { return data; };
  var R0 = readAll_; readAll_ = function (sh) { return sh === SH.DRIVERS ? ${drv} : R0(sh); };
  try { return JSON.stringify(cmList_()); } finally { readAll_ = R0; }
})()`));
const DRV = `[{ id: 'D1', name: '기사가', loginId: 'main01', subId1: 'sub01', status: ST.ACTIVE, createdAt: '2026-01-01' }, { id: 'D2', name: '기사나', loginId: 'main02', status: ST.ACTIVE, createdAt: '2026-01-01' }, { id: 'D3', name: '기사다', loginId: 'main03', subId1: 'sub03', status: ST.ACTIVE, createdAt: '2026-01-01' }]`;
// 메인은 매일 · sub01 은 11/10 한 번 쓰고 12/20 다시 · sub03 은 안 씀 · main02 는 12/06 마지막
let c = CM(`{ D1: (function () { var o = {}; for (var i = -42; i <= 42; i++) o[ymd_(addDays_(parseYmd_('2026-12-16'), i))] = '출근'; o['2026-11-10'] = '527B (sub01) 업무등록'; o['2026-12-20'] = '527B (sub01) 업무등록'; return o; })(),
  D2: (function () { var o = {}; for (var i = -42; i <= -10; i++) o[ymd_(addDays_(parseYmd_('2026-12-16'), i))] = '출근'; return o; })(),
  D3: (function () { var o = {}; for (var i = -42; i <= 42; i++) o[ymd_(addDays_(parseYmd_('2026-12-16'), i))] = '출근'; return o; })() }`, DRV);
const s01 = c.items.find((x) => x.loginId === 'sub01');
t(s01 && s01.sub && s01.kind === 'back' && s01.date === '2026-12-20' && s01.last === '2026-11-10' && s01.key === 'D1~sub01' && s01.main === 'main01', '10 서브 sub01: 11/10 뒤 12/20 다시 → 「2주 미입차 후 복귀」 줄 (기사ID = 서브) ' + JSON.stringify(s01));
t(!c.items.some((x) => x.loginId === 'main01'), '11 메인 main01 은 서브로 뛴 날과 따로 (매일 입차 → 줄 없음)');
const w2 = (c.warn || []).find((x) => x.loginId === 'main02');
t(w2 && w2.left === 5, '12 main02: 12/06 마지막 · 9일 쉼 → 주의 D-5 ' + JSON.stringify(c.warn));
const u3 = c.idle.find((x) => x.loginId === 'sub03');
t(u3 && u3.unused && u3.sub && !c.idle.some((x) => x.loginId === 'main03'), '13 안 쓰는 서브 sub03 → 「안 쓰는 서브」 (메인은 그대로)');
const txt = JSON.parse(ev(`JSON.stringify(cmText_(${JSON.stringify(s01 || {})}))`));
t(/기사ID: sub01/.test(txt) && /복귀/.test(txt), '14 공유 글 기사ID = 서브아이디');

const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
t(/\['c7', '7일 연속', '건'\]/.test(A) && /tab === 'c7'\) return upRes\.over7/.test(A), '15 업로드 표에 「7일 연속」 탭');
t(/data-cmt="idle">입차 없는 ID/.test(A) && /안 쓰는 서브 '/.test(A) && /cm-t w">D-'/.test(A) && /\(x\.key \|\| x\.driverId\) \+ '\|' \+ x\.date/.test(A), '16 Commit 창: 서브 줄 · 주의 D-n · 안 쓰는 서브 접힘 · 보냄 열쇠 아이디별');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
