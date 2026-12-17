// (S747) 스케줄 표 아이디 표시: 서버 칸 표시(runCells) — 칸마다 아이디 · 연속 일수 · 품앗이 서브 넘김 · 화면 코드
//  사용: node sbtest/ts747.js <runner-allinone 폴더>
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
const DATA = (cellsJs) => `(function () {
  var ds = []; for (var i = 0; i < 14; i++) ds.push(ymd_(addDays_(parseYmd_('2026-12-13'), i)));
  var mk = function (id, nm, login, subs, br) { return { id: id, name: nm, loginId: login, subIds: subs, status: ST.ACTIVE, campId: 'C2', camp: '강서1캠프', baseRoute: br, type: '고정', title: '' }; };
  var on = function (from, to, v) { var o = {}; ds.forEach(function (d) { if (d >= from && d <= to) o[d] = v || '출근'; }); return o; };
  var cells = ${cellsJs};
  return { camps: [{ id: 'C1', name: '인천7캠프', rot: '' }, { id: 'C2', name: '강서1캠프', rot: '' }], routes: { C1: ['919C', '919D'], C2: ['527B', '528A', '529A'] },
    drivers: [mk('D1', '기사가', 'main01', ['sub01'], '527B'), mk('D2', '기사나', 'main02', [], '528A'), mk('D3', '기사다', 'main03', ['sub03'], '529A')],
    dates: ds, issues: [], cells: cells, pmRows: Object.keys(cells).filter(function (k) { return /^PM/.test(k); }).map(function (k) { return { id: k, driverId: k.slice(2) }; }) };
})()`;
const run = (cellsJs, target) => JSON.parse(ev(`(function () { var r = schBuildUpload_(${DATA(cellsJs)}, { bizNo: '1', wave: 'WAVE1', target: '${target || '2026-12-13'}', maxDays: 6, marks: true, preCells: {} });
  return JSON.stringify({ cells: r.runCells, maxD: r.maxD, sub: r.subMoved }); })()`));

// 1) 수~화 7일 연속 (주를 넘어감): 6일째 n=6 · 7일째 n=7 · 연속 전체 7 · 시작 12/16
let r = run(`{ D2: on('2026-12-16', '2026-12-22') }`);
const c6 = r.cells['D2|2026-12-21'], c7 = r.cells['D2|2026-12-22'];
t(r.maxD === 6 && c6 && c6.n === 6 && c6.len === 7 && c7 && c7.n === 7 && c7.s === '2026-12-16' && c7.id === 'main02', '1 연속 6일째 · 7일째 ' + JSON.stringify([c6, c7]));
// 1b) (S783) w = 그 주(일~토) 그 아이디 몇 일째 — 수~화 7일 연속이어도 주마다 4일 · 3일 → 빨강(w > 6) 아님
t(c6.w === 2 && c7.w === 3 && !Object.keys(r.cells).some((k) => r.cells[k].w > 6), '1b 주를 넘어가는 연속은 주 일수 4 · 3 ' + JSON.stringify([c6.w, c7.w]));
r = run(`{ D2: on('2026-12-13', '2026-12-19') }`);
t(r.cells['D2|2026-12-19'] && r.cells['D2|2026-12-19'].w === 7 && r.cells['D2|2026-12-18'].w === 6 && Object.keys(r.cells).filter((k) => r.cells[k].w > 6).join() === 'D2|2026-12-19', '1c 일~토 7일 → 토요일 칸만 w 7 ' + JSON.stringify(r.cells['D2|2026-12-19']));
// 2) 5일 연속 · 본인 메인 아이디 → 첫날(복귀 배지용)만 보냄 (S747-2)
r = run(`{ D2: on('2026-12-16', '2026-12-20') }`);
t(Object.keys(r.cells).join() === 'D2|2026-12-16' && r.cells['D2|2026-12-16'].n === 1, '2 짧은 연속은 첫날만 ' + JSON.stringify(r.cells));
// 3) 7일째 품앗이 → 품앗이 줄 칸이 서브로 (m) · 메인 연속은 6일
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
const pm = r.cells['PMD1|2026-12-19'], d16 = r.cells['D1|2026-12-18'];
t(pm && pm.id === 'sub01' && pm.m === 1 && pm.n === 1 && pm.w === 1 && d16 && d16.n === 6 && d16.len === 6 && d16.w === 6, '3 주 7일째 품앗이 날 서브로 · 메인 6일 ' + JSON.stringify([pm, d16]));
// 4) '(sub03) 업무등록' 칸 = 서브 아이디 (짧아도 보냄)
r = run(`{ D3: { '2026-12-18': '529A (sub03) 업무등록' } }`);
t(r.cells['D3|2026-12-18'] && r.cells['D3|2026-12-18'].id === 'sub03', '4 서브 아이디 칸 ' + JSON.stringify(r.cells));
// 5) marks 없이 부르면 runCells 없음 (업로드 표 · Commit 계산은 그대로)
const r5 = JSON.parse(ev(`(function () { var r = schBuildUpload_(${DATA(`{ D2: on('2026-12-13', '2026-12-19') }`)}, { bizNo: '1', wave: 'WAVE1', target: '2026-12-13', maxDays: 6, preCells: {} }); return JSON.stringify({ c: r.runCells || null, o: r.over7.length }); })()`));
t(r5.c === null && r5.o === 1, '5 표시 계산은 marks 때만 ' + JSON.stringify(r5));
// 6) 화면 코드
const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), C = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
t(/function paintRun\(\)/.test(A) && /api\('adm_schRunMarks', from, to\)/.test(A) && /id="sRun7"/.test(A) && /\.sg td\.c\.run7:not\(\.sel\) \{/.test(A) && /try \{ rkChip\(\); \}/.test(A), '6 화면: 칸 표시 · 점검 칩 · 서버 부름');
t(/function adm_schRunMarks\(token, from, to\)/.test(C) && /const FS_READ_FNS = \['adm_schRunMarks'/.test(C), '7 서버 함수 · 읽기 전용 목록');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
