// (S268) 주 근무일 세기(올리는 첫 날 이전 포함) · 기사앱에 서브아이디 출근 표시 · 내려받기 주소 유지
//  사용: node sbtest/ts268.js <runner-allinone 폴더>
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
const DATA = `(function () {
  var wk = ['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19'];
  var mk = function (id, nm, login, subs) { return { id: id, name: nm, loginId: login, subIds: subs, status: ST.ACTIVE, campId: 'C2', camp: '강서1캠프', baseRoute: id === 'D1' ? '527B' : '528A', type: '고정', title: '' }; };
  var c1 = {}; wk.forEach(function (d, i) { c1[d] = i === 6 ? '고정휴무' : '출근'; });   // 일~금 6일 근무 · 토 휴무
  return { camps: [{ id: 'C1', name: '인천7캠프', rot: '' }, { id: 'C2', name: '강서1캠프', rot: '' }], routes: { C1: ['919C', '919D'], C2: ['527B', '528A'] },
    drivers: [mk('D1', '기사가', 'main01', ['sub01']), mk('D2', '기사나', 'main02', ['sub02'])], dates: wk, issues: [],
    cells: { D1: c1, D2: c1, PMD1: { '2026-12-19': '인천7 919CD' }, PMD2: { '2026-12-13': '인천7 919CD' } }, pmRows: [{ id: 'PMD1', driverId: 'D1' }, { id: 'PMD2', driverId: 'D2' }] };
})()`;
const run = (target) => JSON.parse(ev(`(function () { var r = schBuildUpload_(${DATA}, { bizNo: '1', wave: 'WAVE1', target: '${target}', maxDays: 6 }); return JSON.stringify({ rows: r.weeks[0], over7: r.over7, sub: r.subMoved }); })()`));
// 1) 주 중간(목요일)에 표를 만들어도 일~수 근무를 세어 토요일 품앗이(7일째)를 서브아이디로
let r = run('2026-12-17');
const sat = r.rows.filter((x) => x[0] === '2026-12-19' && /919/.test(x[7]));
t(sat.length === 1 && sat[0][4] === 'sub01' && r.sub.some((x) => x[0] === '2026-12-19' && x[2] === 'main01'), '1 목요일에 만든 표: 일~금 6일 + 토 품앗이 = 7일 → 토요일은 서브아이디 ' + JSON.stringify(sat.map((x) => [x[0], x[4]])));
t(r.rows.every((x) => x[0] >= '2026-12-17'), '2 올리는 줄은 그대로 목요일부터만');
// 2) 이미 지난(올린) 날의 품앗이는 옮기지 않고 주7일 경고로 남김 — 기사나: 일요일 품앗이 + 일~금 근무 … 일요일은 본인 칸도 출근이라 6일 → 경고 없음
t(!r.sub.some((x) => x[2] === 'main02') && !r.over7.some((x) => x[4] === 'main02'), '3 6일 근무(같은 날 품앗이 겹침)는 그대로');
// 3) 기사앱: 내가 받은 품앗이 날의 출근 아이디
const up = JSON.parse(ev(`(function () { schRead_ = function () { return ${DATA}; }; return JSON.stringify(schUpIdsOf_({ id: 'D1', loginId: 'main01', subId1: 'sub01', subId2: '' }, { '2026-12-19': [{ role: '수행', status: '확정' }] })); })()`));
t(up['2026-12-19'] === 'sub01' && Object.keys(up).length === 1, '4 기사앱용 계산: 12/19 = sub01 ' + JSON.stringify(up));
const up2 = JSON.parse(ev(`(function () { var n = 0; schRead_ = function () { n++; return ${DATA}; }; var a = schUpIdsOf_({ id: 'D9', loginId: 'main09', subId1: '', subId2: '' }, { '2026-12-19': [{ role: '수행', status: '확정' }] }); var b = schUpIdsOf_({ id: 'D1', loginId: 'main01', subId1: 'sub01' }, { '2026-12-19': [{ role: '맡김', status: '확정' }] }); return JSON.stringify({ a: a, b: b, n: n }); })()`));
t(!Object.keys(up2.a).length && !Object.keys(up2.b).length && up2.n === 0, '5 서브아이디가 없거나 받은 품앗이가 없으면 계산하지 않음');
const I = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8'), A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), C = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
t(/x\.upId \? '<i class="sid">서브아이디 '/.test(I) && /\.mc \.v \.sid \{/.test(I) && /x\.text \+= ' · 서브아이디 ' \+ up\[d\] \+ ' 로 출근'/.test(C), '6 기사앱 내 스케줄: 품앗이 칸에 「서브아이디 ○○」 · 설명에 「서브아이디 ○○ 로 출근」');
t(!/a\.click\(\); setTimeout\(\(\) => URL\.revokeObjectURL\(a\.href\), 5000\)/.test(A) && (A.match(/a\.remove\(\); \}, 180000\)/g) || []).length >= 10, '7 내려받기: 파일 주소를 3분 동안 살려 둠 (예전 5초 · 0.5초 → 브라우저가 확인을 기다리는 사이 끊겨 「확인되지 않음」 파일로 남음)');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
