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
  return JSON.stringify({ rows: [].concat.apply([], r.weeks), over7: r.over7, sub: r.subMoved, subBack: r.subBack }); })()`));
const idOn = (r, d, re) => r.rows.filter((x) => x[0] === d && re.test(x[7])).map((x) => x[4]);

// (S783) 규칙이 바뀜: 같은 아이디 일~토 한 주 7일만 막힘 (일요일에 다시 셈) — 주를 넘어가는 연속은 올라감
// 1) 일~토 한 주 7일 → 「주 7일」
let r = run(`{ D2: on('2026-12-13', '2026-12-19') }`);
t(r.over7.length === 1 && r.over7[0][4] === 'main02' && r.over7[0][5] === '주 7일' && r.over7[0][7] === '12/13~12/19', '1 일~토 한 주 7일 → 「주 7일」 ' + JSON.stringify(r.over7.map((x) => [x[0], x[4], x[5], x[7]])));
// 1b) 주를 넘어가는 7일 연속 (수~토 4일 + 일~화 3일) · 12일 연속 (월~토 + 일~금) 은 괜찮음
r = run(`{ D2: on('2026-12-16', '2026-12-22') }`);
t(!r.over7.length, '1b 수~화 7일 연속 (주를 넘어감) 은 경고 없음 ' + JSON.stringify(r.over7.map((x) => [x[0], x[4], x[7]])));
r = run(`{ D2: on('2026-12-14', '2026-12-25') }`);
t(!r.over7.length, '1c 월~토 + 일~금 12일 연속은 경고 없음');
r = run(`{ D2: on('2026-12-14', '2026-12-26') }`);
t(r.over7.length === 1 && r.over7[0][7] === '12/20~12/26' && r.over7[0][0] === '2026-12-20', '1d 13일째(둘째 주 토요일)에 그 주 7일 → 경고 ' + JSON.stringify(r.over7.map((x) => [x[0], x[7]])));
// 2) 6일 연속 → 경고 없음
r = run(`{ D2: on('2026-12-13', '2026-12-18') }`);
t(!r.over7.length, '2 6일 연속은 그대로');
// 3) 연속 끝날이 품앗이 · 서브아이디 있음 → 그날은 서브아이디로, 경고 없음
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(!r.over7.length && idOn(r, '2026-12-19', /919/).join() === 'sub01' && r.sub.length === 1 && r.sub[0][2] === 'main01', '3 7일째 품앗이 → 서브아이디 sub01 ' + JSON.stringify(r.sub));
// 4) 품앗이가 연속 가운데 (늦은 날부터) · 서브로 옮기면 연속이 끊김
r = run(`{ D1: (function () { var o = on('2026-12-13', '2026-12-19'); delete o['2026-12-16']; return o; })(), PMD1: { '2026-12-16': '인천7 919CD' } }`);
t(!r.over7.length && idOn(r, '2026-12-16', /919/).join() === 'sub01', '4 주 가운데 품앗이 날을 서브로 → 본 아이디는 주 6일');
// 5) 서브아이디 따로: '(sub03) 업무등록' 7일 연속 → sub03 경고 · 메인은 따로
r = run(`{ D3: on('2026-12-13', '2026-12-19', '529A (sub03) 업무등록') }`);
t(r.over7.some((x) => x[4] === 'sub03') && !r.over7.some((x) => x[4] === 'main03'), '5 서브아이디 주 7일도 따로 잡음');
// 6) 메인 4일 + 서브 3일 → 아이디가 달라 연속 아님
r = run(`{ D3: (function () { var o = on('2026-12-13', '2026-12-16'); ['2026-12-17', '2026-12-18', '2026-12-19'].forEach(function (d) { o[d] = '529A (sub03) 업무등록'; }); return o; })() }`);
t(!r.over7.length, '6 메인 4일 + 서브 3일 = 아이디가 달라 괜찮음');
// 7) 보는 기간 앞(지난주 수~토)에 이미 일한 날도 이어서 셈
r = run(`{ D2: on('2026-12-13', '2026-12-18') }`, '2026-12-13', `{ D2: { '2026-12-09': '출근', '2026-12-10': '출근', '2026-12-11': '출근', '2026-12-12': '출근' } }`);
t(!r.over7.length, '7 지난주 수~토 + 이번 주 일~금 = 10일 연속이어도 주마다 6일까지라 경고 없음 ' + JSON.stringify(r.over7.map((x) => [x[0], x[7]])));
// 8) 서브도 그날 7일 연속이 되면 옮기지 않고 경고
r = run(`{ D1: (function () { var o = on('2026-12-13', '2026-12-18'); ['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18'].forEach(function (d) { o[d] = '527B'; }); return o; })(), D3: on('2026-12-13', '2026-12-18', '529A (sub01) 업무등록'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(r.over7.some((x) => x[4] === 'main01') && idOn(r, '2026-12-19', /919/).join() === 'main01', '8 서브도 그 주 꽉 차면(6일) 옮기지 않고 경고');
// 9) 고칠 수 없는 지난 연속(target 전)만 있으면 경고 없음
r = run(`{ D2: on('2026-12-13', '2026-12-19') }`, '2026-12-20');
t(!r.over7.length, '9 이미 지난 연속(올리는 날 전)만이면 경고 줄 없음');

// 10a) (검토) 이미 올린 날(target 전)의 품앗이는 옮긴 것으로 치지 않음 → 12/10~15 6일(12/15 품앗이) + 12/16 근무 = 7일 연속 경고
r = run(`{ D1: (function () { var o = on('2026-12-13', '2026-12-19'); delete o['2026-12-15']; return o; })(), PMD1: { '2026-12-15': '인천7 919CD' } }`, '2026-12-16');
t(r.over7.some((x) => x[4] === 'main01') && !r.sub.length, '10a 지난 품앗이 날은 그대로 메인 → 7일째(올리는 날)에 경고 ' + JSON.stringify(r.over7.map((x) => [x[0], x[4], x[7]])));
// 10b) (검토) 같은 날 본인 노선 + 품앗이 → 그날은 옮기지 않음 (본인 노선 줄까지 서브로 가지 않게)
r = run(`{ D1: on('2026-12-13', '2026-12-19'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(!r.sub.length && r.over7.some((x) => x[4] === 'main01'), '10b 본인 근무가 있는 품앗이 날은 서브로 안 옮기고 경고');
// 10c) (검토) 이름은 아이디 주인 — 기사다 칸에 '(main02) 업무등록' 7일 → 경고 이름 = 기사나
r = run(`{ D3: on('2026-12-13', '2026-12-19', '529A (main02) 업무등록') }`);
const n2 = r.over7.find((x) => x[4] === 'main02');
t(n2 && n2[10] === '기사나', '10c 경고 이름 = 아이디 주인 ' + JSON.stringify(n2 && n2[10]));

// 10d) (2차 검토) 다른 기사 칸에 적은 '(main01) 업무등록' 이 있는 날은 품앗이라도 옮기지 않음 (그 줄까지 서브로 가지 않게)
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' }, D2: { '2026-12-19': '528A (main01) 업무등록' } }`);
t(!r.sub.length && r.over7.some((x) => x[4] === 'main01'), '10d 다른 칸이 명시한 아이디 줄은 안 바뀜 · 경고 ' + JSON.stringify(r.sub));
// 10e) (2차 검토) 서브로 옮긴 날 그 서브가 14일 안에 입차 없으면 복귀 Commit 필요 (subBack)
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(r.subBack.length === 1 && r.subBack[0][0] === '2026-12-19' && r.subBack[0][1] === 'sub01', '10e 옮긴 날 복귀 Commit 필요 표시 ' + JSON.stringify(r.subBack));
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`, '2026-12-13', `{ D3: { '2026-12-10': '529A (sub01) 업무등록' } }`);
t(!r.subBack.length && r.sub.length === 1, '10f 12일 전에 쓴 서브면 복귀 필요 없음 ' + JSON.stringify(r.subBack));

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
t(/\['c7', '주 7일', '건'\]/.test(A) && /tab === 'c7'\) return upRes\.over7/.test(A), '15 업로드 표에 「주 7일」 탭');
t(/data-cmt="idle">입차 없는 ID/.test(A) && /안 쓰는 서브 '/.test(A) && /cm-t w">D-'/.test(A) && /\(x\.key \|\| x\.driverId\) \+ '\|' \+ x\.date/.test(A), '16 Commit 창: 서브 줄 · 주의 D-n · 안 쓰는 서브 접힘 · 보냄 열쇠 아이디별');
t(/else \{ const L = CMX\.tab === 'todo' \? todo : sent;[^\n]*\n    if \(D\.upErr\)/.test(A), '16b 계산 실패 표시 줄이 탭 if/else 를 끊지 않음');
// 17) (검토) 다른 명의 아이디로 올린 날은 메인 입차가 아님 · 앞으로 둘째 입차일도 복귀 판정
c = CM(`{ D2: (function () { var o = {}; o['2026-11-20'] = '출근'; o['2026-12-10'] = '528A (main03) 업무등록'; o['2026-12-18'] = '출근'; o['2026-12-19'] = '출근'; o['2027-01-10'] = '출근'; return o; })() }`, DRV);
const m2 = c.items.filter((x) => x.loginId === 'main02').map((x) => x.date + ':' + x.kind + ':' + x.last);
t(m2.join() === '2026-12-18:back:2026-11-20,2027-01-10:back:2026-12-19', '17 다른 명의 칸은 빼고 · 앞으로 둘째 복귀도 ' + JSON.stringify(m2));
// 18) (2차 검토) 업로드 계산이 실패해도 앞으로 입차일은 칸으로 · 쿠팡 아이디 없는 신규 기사도 · 다른 기사 칸의 '(main02)' 는 기사나 이력으로
c = JSON.parse(ev(`(function () {
  var data = ${DATA(`{ D1: { '2026-12-01': '527B (main02) 업무등록' }, D2: { '2026-12-20': '출근' }, D3: { '2026-12-18': '출근' } }`)};
  data.dates = []; for (var i = -42; i <= 42; i++) data.dates.push(ymd_(addDays_(parseYmd_('2026-12-16'), i)));
  schRead_ = function () { return data; }; var B0 = schBuildUpload_; schBuildUpload_ = function () { throw new Error('시험 실패'); };
  var R0 = readAll_; readAll_ = function (sh) { return sh === SH.DRIVERS ? [{ id: 'D1', name: '기사가', loginId: 'main01', status: ST.ACTIVE, createdAt: '2026-01-01' }, { id: 'D2', name: '기사나', loginId: 'main02', status: ST.ACTIVE, createdAt: '2026-01-01' }, { id: 'D3', name: '기사다', loginId: '', status: ST.ACTIVE, createdAt: '2026-12-10' }] : R0(sh); };
  try { return JSON.stringify(cmList_()); } finally { readAll_ = R0; schBuildUpload_ = B0; }
})()`));
const b2 = c.items.find((x) => x.loginId === 'main02'), n3 = c.items.find((x) => x.driverId === 'D3');
t(c.upErr && b2 && b2.date === '2026-12-20' && b2.last === '2026-12-01' && n3 && n3.kind === 'new' && n3.date === '2026-12-18', '18 계산 실패여도 칸으로 · 다른 칸의 (main02) = 기사나 12/01 · 아이디 없는 신규 12/18 ' + JSON.stringify([b2, n3, c.upErr]));
// 19) (3차 검토) 신규입차 Commit 창에서 이미 공유한 복귀 건은 업로드 제목 subBack 에서 뺌
ev(`PropertiesService.getScriptProperties().setProperty(CM.PROP, JSON.stringify({ 'D1~sub01|2026-12-19': 1765900000000 }))`);
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(!r.subBack.length && r.sub.length === 1, '19 이미 공유한 복귀는 subBack 에서 빠짐 ' + JSON.stringify(r.subBack));
ev(`PropertiesService.getScriptProperties().deleteProperty(CM.PROP)`);
// 20) (3차 검토) 다른 기사 품앗이 줄에 적은 '(main01) 업무등록' 이 있는 날은 옮기지 않음
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' }, PMD2: { '2026-12-19': '인천7 919C (main01) 업무등록' } }`);
t(!r.sub.length && r.over7.some((x) => x[4] === 'main01'), '20 다른 기사 품앗이 줄의 명시 아이디도 안 바뀜 ' + JSON.stringify(r.sub));
// 21) (3차 검토) 정적: 앞으로 칸은 적힌 아이디로 판단 · runErr 면 업로드 줄 안 씀 · 이름 채우기 · 자료 점검은 줄별 안내
const HG = fs.readFileSync(path.join(SRC, 'Home.gs'), 'utf8'), CG = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8'), PG = fs.readFileSync(path.join(SRC, 'Perf.gs'), 'utf8');
t(/if \(d >= today && (!upErr|hasUp) && !\/\^#\/\.test\(id\)\) return;/.test(HG) && /if \(r\.runErr\) upErr = r\.runErr;[^\n]*\n    else \(r\.weeks/.test(HG) && /if \(!w\.name && name\) w\.name = name;/.test(CG) && /str_\(x\[8\]\) \|\| x\[7\]/.test(PG), '21 적힌 아이디 · runErr 칸만 · 이름 채움 · 점검 안내');
// 22) (4차 검토) 업로드 줄을 쓸지는 기사 돌기 전에 정함 · 품앗이 실패는 따로 · 공유 기록은 한 번 읽음 · 주인 = 메인 먼저
t(/const hasUp = !upErr; let pmErr = '';/.test(HG) && /d >= today && hasUp &&/.test(HG) && /if \(pmErr\) upErr = upErr \|\| pmErr;/.test(HG) && /catch \(e\) \{ up = \{\};/.test(HG) && /let sentM = null; const sentOf/.test(CG) && /\[ownerOf\[k\], ownerOf\[sk\]\]/.test(CG), '22 hasUp 고정 · pmErr 따로 · sentOf 한 번 · 옮긴 기사/서브 주인 둘 다');
ev(`PropertiesService.getScriptProperties().setProperty(CM.PROP, JSON.stringify({ 'D1~sub01|2026-12-19': 1765900000000 }))`);
r = run(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`);
t(!r.subBack.length, '22b 공유 기록 그대로 빠짐');
ev(`PropertiesService.getScriptProperties().deleteProperty(CM.PROP)`);
// 23) (5차 검토) 공유 기록을 못 읽어도 업로드 계산(runErr)은 그대로 · 복귀 표시는 남김
r = JSON.parse(ev(`(function () { var __cs = cmSent_; cmSent_ = function () { throw new Error('기록 실패'); }; try { var r = schBuildUpload_(${DATA(`{ D1: on('2026-12-13', '2026-12-18'), PMD1: { '2026-12-19': '인천7 919CD' } }`)}, { bizNo: '1', wave: 'WAVE1', target: '2026-12-13', maxDays: 6 }); return JSON.stringify({ runErr: r.runErr || '', subBack: r.subBack, sub: r.subMoved }); } finally { cmSent_ = __cs; } })()`));
t(!r.runErr && r.subBack.length === 1 && r.sub.length === 1, '23 공유 기록 실패 → runErr 없음 · 복귀 표시 남김 ' + JSON.stringify(r));
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
