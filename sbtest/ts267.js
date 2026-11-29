// (S267) 어드민 업로드 표: 주 6일을 넘는 아이디의 품앗이 날은 서브아이디로 올림
//  사용: node sbtest/ts267.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
KDate.__setClock(() => Date.parse('2026-11-18T09:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); ensureCompany_();");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const run = (extra) => JSON.parse(ev(`(function () {
  var wk = ['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19'];
  var mk = function (id, nm, login, subs) { return { id: id, name: nm, loginId: login, subIds: subs, status: ST.ACTIVE, campId: 'C2', camp: '강서1캠프', baseRoute: id === 'D1' ? '527B' : id === 'D2' ? '528A' : '529A', type: '고정', title: '' }; };
  var six = function () { var o = {}; wk.forEach(function (d, i) { o[d] = i === 0 ? '고정휴무' : '출근'; }); return o; };
  var data = { camps: [{ id: 'C1', name: '인천7캠프', rot: '' }, { id: 'C2', name: '강서1캠프', rot: '' }], routes: { C1: ['919C', '919D', '920A'], C2: ['527B', '528A', '529A'] },
    drivers: [mk('D1', '기사가', 'main01', ['sub01']), mk('D2', '기사나', 'main02', []), mk('D3', '기사다', 'main03', ['sub03'])],
    dates: wk, issues: [], cells: { D1: six(), D2: six(), D3: six(), PMD1: { '2026-12-13': '인천7 919CD' }, PMD2: { '2026-12-13': '인천7 920A' } },
    pmRows: [{ id: 'PMD1', driverId: 'D1' }, { id: 'PMD2', driverId: 'D2' }] };
  ${extra || ''}
  var r = schBuildUpload_(data, { bizNo: '1', wave: 'WAVE1', target: '2026-12-13', maxDays: 6 });
  return JSON.stringify({ rows: r.weeks[0], over7: r.over7, sub: r.subMoved });
})()`));
const of = (r, id) => r.rows.filter((x) => String(x[4]) === id);
// 1) 월~토 근무 + 일요일 품앗이 = 7일 → 일요일 품앗이는 서브아이디로
let r = run();
const s1 = of(r, 'sub01');
t(s1.length === 1 && s1[0][0] === '2026-12-13' && s1[0][2] === '인천7' && /919C/.test(s1[0][7]) && /919D/.test(s1[0][7]), '1 일요일 품앗이(인천7 919CD)는 서브아이디 sub01 로 올라감 ' + JSON.stringify(s1.map((x) => [x[0], x[2], x[4], x[7]])));
t(of(r, 'main01').length === 6 && !of(r, 'main01').some((x) => x[0] === '2026-12-13'), '2 본 아이디는 월~토 6일만');
t(!r.over7.some((x) => x[4] === 'main01' || x[4] === 'sub01') && r.sub.length === 1 && r.sub[0][2] === 'main01' && r.sub[0][3] === 'sub01', '3 주7일 경고에서 빠지고 · 서브로 올린 목록에 남음');
// 2) 서브아이디가 없는 기사는 그대로 주7일 경고
t(of(r, 'main02').length === 7 && r.over7.some((x) => x[4] === 'main02'), '4 서브아이디 없는 기사는 그대로 올리고 「주7일」 경고');
// 3) 품앗이가 없는 6일 근무 기사는 손대지 않음
t(of(r, 'main03').length === 6 && !of(r, 'sub03').length, '5 6일 근무(품앗이 없음)는 그대로');
// 4) 주 6일 안이면 품앗이여도 본 아이디로
r = run("data.cells.D1['2026-12-19'] = '휴무';");
t(of(r, 'main01').length === 6 && of(r, 'main01').some((x) => x[0] === '2026-12-13') && !of(r, 'sub01').length && !r.sub.length, '6 품앗이를 받아도 주 6일 안이면 본 아이디 그대로');
// 5) 서브아이디가 그날 이미 올라가 있으면 옮기지 않고 경고로 남김
r = run("data.cells.D3 = {}; data.cells.D3['2026-12-13'] = '529A (sub01) 업무등록';");
t(of(r, 'main01').length === 7 && r.over7.some((x) => x[4] === 'main01') && !r.sub.length, '7 서브아이디가 그날 이미 쓰이면 옮기지 않고 「주7일」 경고');
// 6) 노선 변경 예약으로 「캠프 없음 · 백업」이 된 고정 기사: 그날 칸의 캠프 · 노선으로 올라가야 함 (예전: 칸이 통째로 빠져 미입차로 잡힘)
r = JSON.parse(ev(`(function () {
  var wk = ['2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11','2026-12-12'];
  var data = { camps: [{ id: 'C2', name: '강서1캠프', rot: '' }, { id: 'C8', name: '인천8캠프', rot: '' }], routes: { C2: ['527B'], C8: ['122D'] },
    drivers: [{ id: 'D1', name: '기사가', loginId: 'main01', subIds: [], status: ST.ACTIVE, campId: 'C8', camp: '인천8캠프', baseRoute: '122D', type: '고정', title: '',
        segs: [{ from: '0000-01-01', to: '2026-12-05', campId: 'C8', baseRoute: '122D' }, { from: '2026-12-06', to: '9999-12-31', campId: '', baseRoute: '백업' }] },
      { id: 'D2', name: '기사나', loginId: 'main02', subIds: [], status: ST.ACTIVE, campId: 'C8', camp: '인천8캠프', baseRoute: '122D', type: '고정', title: '' }],
    dates: wk, issues: [], cells: { D1: { '2026-12-08': '강서1 527B', '2026-12-09': '강서1 527B' }, D2: { '2026-12-08': '출근', '2026-12-09': '출근' } }, pmRows: [] };
  var x = schBuildUpload_(data, { bizNo: '1', wave: 'WAVE1', target: '2026-12-08', maxDays: 6 });
  return JSON.stringify({ rows: x.weeks[0], missing: x.missing });
})()`));
const g = r.rows.filter((x) => x[4] === 'main01');
t(g.length === 2 && g.every((x) => x[2] === '강서1' && x[7] === '527B') && !r.missing.some((x) => x[2] === '강서1' && (x[0] === '2026-12-08' || x[0] === '2026-12-09')), '9 「캠프 없음 · 백업」으로 바뀐 고정 기사의 칸(강서1 527B)이 올라가고 미입차로 안 잡힘 ' + JSON.stringify(g.map((x) => [x[0], x[2], x[7]])));
// 화면: 서브로 올린 줄 안내
const H = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
t(/서브아이디로 올림/.test(H) && /r\.subMoved/.test(H), '8 업로드 표 제목에 「서브아이디로 올림 N건」');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
