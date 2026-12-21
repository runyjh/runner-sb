// (S845) 캠프 회전 바뀌는 날 (예: 서초1 2027-01-01부터 F3 추가): 그 전 날짜는 기본 회전 그대로, 그날부터 바뀐 회전
//  사용: node sbtest/ts845.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate; const G = sbMakeGas(S, { Date: KDate });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
let clock = '2026-12-21T09:00:00+09:00';
KDate.__setClock(() => Date.parse(clock));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); ensureCompany_();");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const J = (s) => JSON.parse(ev('JSON.stringify(' + s + ')'));

// 1) 회전 계산 함수
const C = "{ id: 'C1', name: '서초1캠프', rot: 'D1,D2', rotPlan: '2027-01-01 D1,D2,F3' }";
t(J(`campRotOn_(${C}, '2026-12-31')`).join() === 'D1,D2', '1 바뀌는 날 전날(12/31)은 기본 회전 D1,D2');
t(J(`campRotOn_(${C}, '2027-01-01')`).join() === 'D1,D2,F3' && J(`campRotOn_(${C}, '2027-03-05')`).join() === 'D1,D2,F3', '2 1/1부터는 D1,D2,F3');
t(J(`campRotOn_(${C}, new Date(2027, 0, 1))`).join() === 'D1,D2,F3' && J(`campRotOn_(${C}, '2027. 1. 1')`).join() === 'D1,D2,F3', '3 날짜가 Date · 점 찍은 글자여도 같게');
t(J(`campRotOn_(${C}, '')`).join() === 'D1,D2' && J("campRotOn_({ rot: 'D1,D2' }, '2027-01-05')").join() === 'D1,D2' && J("campRotOn_({}, '2027-01-05')").join() === 'D1,D2,F3', '4 날짜 없음 · 예약 없음은 예전 그대로');
t(J("campRotOn_({ rot: 'D1,D2', rotPlan: '2027-13-01 F3' }, '2027-02-01')").join() === 'D1,D2' && J("campRotOn_({ rot: 'D1,D2', rotPlan: 'abc' }, '2027-02-01')").join() === 'D1,D2', '5 못 읽는 예약은 무시');
t(J(`campRotAll_(${C})`).join() === 'D1,D2,F3', '6 오늘(12/21) 기준 앞으로 도는 회전 모두 = D1,D2,F3 (기본노선 · 칸 글자 기준)');
t(J("campRotAll_({ rot: 'D1,D2,F3', rotPlan: '2027-01-01 D1,D2' })").join() === 'D1,D2,F3', '7 회전이 줄어드는 예약도 합집합');

// 2) 쿠팡 업로드: 410AB 기사 한 명 (회전 안 적음 = 그날 캠프 전체 회전)
const up = (base, extra) => JSON.parse(ev(`(function () {
  var wk = ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02'];
  var cells = {}; wk.forEach(function (d) { cells[d] = '출근'; });
  var data = { camps: [${C}], routes: { C1: ['410AB'] },
    drivers: [{ id: 'D1', name: '기사가', loginId: 'main01', subIds: [], status: ST.ACTIVE, campId: 'C1', camp: '서초1캠프', baseRoute: '${base}', type: '고정', title: '' }],
    dates: wk, issues: [], cells: { D1: cells }, pmRows: [] };
  ${extra || ''}
  var r = schBuildUpload_(data, { bizNo: '1', wave: 'WAVE1', target: '2026-12-27', maxDays: 7 });
  return JSON.stringify({ rows: r.weeks[0], missing: r.missing });
})()`));
let r = up('410AB');
const rot = (d) => (r.rows.filter((x) => x[0] === d && x[4] === 'main01')[0] || [])[6];
t(rot('2026-12-31') === 'D1,D2' && rot('2027-01-01') === 'D1,D2,F3' && rot('2027-01-02') === 'D1,D2,F3', '8 업로드 회전: 12/31 D1,D2 · 1/1부터 D1,D2,F3 ' + JSON.stringify([rot('2026-12-31'), rot('2027-01-01')]));
const missOn = (d) => (r.missing || []).filter((x) => x[0] === d);
t(!(r.missing || []).length, '9 회전을 안 적은 기사는 1/1 전후 모두 미입차 없음 ' + JSON.stringify(r.missing));
r = up('410AB (D1,D2)');
t(!missOn('2026-12-31').length && missOn('2027-01-01').length > 0 && /F3/.test(JSON.stringify(missOn('2027-01-01'))), '10 「410AB (D1,D2)」 기사만 있으면 12/31은 미입차 없음 · 1/1부터 F3 미입차 ' + JSON.stringify(missOn('2027-01-01')));
r = up('410AB (D1,D2)', "data.drivers.push({ id: 'D2', name: '기사나', loginId: 'main02', subIds: [], status: ST.ACTIVE, campId: 'C1', camp: '서초1캠프', baseRoute: '410AB (F3)', type: '고정', title: '' }); data.cells.D2 = {}; wk.forEach(function (d) { data.cells.D2[d] = d >= '2027-01-01' ? '출근' : '휴무'; });");
const f3 = r.rows.filter((x) => x[4] === 'main02');
t(!(r.missing || []).length && f3.length === 2 && f3.every((x) => x[6] === 'F3'), '11 F3 기사(410AB (F3))를 1/1부터 넣으면 미입차 없음 · F3 줄로 올라감 ' + JSON.stringify(f3.map((x) => [x[0], x[6]])));

// 3) 노선관리 캠프 저장: 회전 바뀌는 날 넣기 · 지우기
let s = call('adm_campSave', [tok, { name: '서초1캠프', address: '', memo: '', rot: 'D1,D2' }]);
const cid = s.ok ? J("readAll_(SH.CAMPS).filter(function (o) { return o.name === '서초1캠프'; })[0].id") : '';
const camp = () => J(`master_().camps.filter(function (c) { return c.id === '${cid}'; })[0]`);
s = call('adm_campSave', [tok, { id: cid, name: '서초1캠프', address: '', memo: '', rot: 'D1,D2', rotPlan: { date: '2027-01-01', rot: 'd1, d2 f3' } }]);
t(s.ok && camp().rotPlan === '2027-01-01 D1,D2,F3' && camp().rot === 'D1,D2', '12 저장: rotPlan 「2027-01-01 D1,D2,F3」 · 기본 회전은 D1,D2 그대로 ' + JSON.stringify(s.ok ? camp() : s));
s = call('adm_campSave', [tok, { id: cid, name: '서초1캠프', address: '', memo: '', rot: 'D1,D2', rotPlan: { date: '2027-01-01', rot: '' } }]);
t(!s.ok && /회전/.test(s.msg), '13 날짜만 있고 회전이 없으면 막음 · ' + s.msg);
s = call('adm_campSave', [tok, { id: cid, name: '서초1캠프', address: '', memo: '', rot: 'D1,D2', rotPlan: { date: '2027-02-30', rot: 'F3' } }]);
t(!s.ok && /날/.test(s.msg), '14 없는 날짜는 막음 · ' + s.msg);
s = call('adm_campSave', [tok, { id: cid, name: '서초1캠프', address: '', memo: '서초', rot: 'D1,D2' }]);
t(s.ok && camp().rotPlan === '2027-01-01 D1,D2,F3', '15 rotPlan 을 안 보내면 그대로 둠');
// 기사 · 품앗이 회전 (그날 기준)
ev(`appendObj_(SH.DRIVERS, { id: 'D9', name: '기사가', status: ST.ACTIVE, schCamp: '서초1캠프', schCampId: '${cid}', baseRoute: '410AB', loginId: 'main09' });`);
t(J("issCtxMaker_()(driverById_('D9'), '2026-12-31').rots").join() === 'D1,D2' && J("issCtxMaker_()(driverById_('D9'), '2027-01-01').rots").join() === 'D1,D2,F3', '16 이슈 · 품앗이 기사 회전: 12/31 D1,D2 · 1/1 D1,D2,F3');
t(J(`pmSplitRots_('${cid}', '2026-12-30')`).join() === 'D1,D2' && J(`pmSplitRots_('${cid}', '2027-01-03')`).join() === 'D1,D2,F3', '17 품앗이 나누기 회전도 일감 날짜 기준');
t(!J('campRotMap_()')['서초1'], '18 기사앱 칸 표시 기준(campRotMap_) = 앞으로 도는 회전 D1,D2,F3 → 서초1은 「전체」로 봄 (「410AB (D1,D2)」 글자가 그대로 보임)');
clock = '2027-01-05T09:00:00+09:00';
t(J(`campRotAll_(master_().camps.filter(function (c) { return c.id === '${cid}'; })[0])`).join() === 'D1,D2,F3', '19 바뀌는 날이 지나면 바뀐 회전만');
clock = '2026-12-21T09:00:00+09:00';
s = call('adm_campSave', [tok, { id: cid, name: '서초1캠프', address: '', memo: '', rot: 'D1,D2', rotPlan: '' }]);
t(s.ok && camp().rotPlan === '' && J(`campRotOn_(master_().camps.filter(function (c) { return c.id === '${cid}'; })[0], '2027-01-05')`).join() === 'D1,D2', '20 지우기 (rotPlan 빈칸) → 예전처럼 D1,D2만');

// 4) 관리자 화면: 회전 도우미 · 스케줄 계산(SchedCalc) 날짜별 회전
const H = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
const grab = (start, end) => { const i = H.indexOf(start); const j = H.indexOf(end, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + start); return H.slice(i, j + end.length); };
const helpers = grab('  function rotListOf(v)', "    const a = rotBaseOf(c); return ['D1', 'D2', 'F3'].filter((x) => a.includes(x) || p.rots.includes(x));\n  }");
const HP = new Function(helpers + '; return { rotOnC, rotAllC, rotPlanOf };')();
const c1 = { rot: 'D1,D2', rotPlan: '2027-01-01 D1,D2,F3' };
t(HP.rotOnC(c1, '2026-12-31').join() === 'D1,D2' && HP.rotOnC(c1, '2027-01-01').join() === 'D1,D2,F3' && HP.rotAllC(c1).join() === 'D1,D2,F3' && HP.rotOnC({}, '2027-01-01').join() === 'D1,D2,F3', '21 화면 도우미 rotOnC · rotAllC 가 서버와 같음');
const SC = new Function(grab('const SchedCalc = (function () {', 'return { compute, routeExpand, isWorkDay };\n  })();') + '; return SchedCalc;')();
const cmp = (rows) => SC.compute(rows, { 서초1: [['D1', 'D2'], ['D1', 'D2', 'F3']] }, 2, []);
const row = (key, base, cells) => ({ key, camp: '서초1', name: key, baseRoute: base, type: '고정', cells });
let m = cmp([row('a', '410AB', ['출근', '출근'])]);
t(!JSON.stringify(m.missing[0] || []).includes('410') && !JSON.stringify(m.missing[1] || []).includes('410'), '22 스케줄 미입차: 회전 안 적은 410AB 는 12/31 · 1/1 모두 미입차 없음 ' + JSON.stringify(m.missing));
m = cmp([row('a', '410AB (D1,D2)', ['출근', '출근'])]);
t(!JSON.stringify(m.missing[0] || []).includes('410') && /410.*F3/.test(JSON.stringify(m.missing[1] || [])), '23 스케줄 미입차: 410AB (D1,D2) 만 있으면 1/1에만 F3 미입차 ' + JSON.stringify(m.missing));
m = cmp([row('a', '410AB (D1,D2)', ['출근', '출근']), row('b', '410AB (F3)', ['휴무', '출근'])]);
t(!JSON.stringify(m.missing).includes('410') && !(m.dups[0] || []).length && !(m.dups[1] || []).length, '24 F3 기사를 1/1부터 넣으면 미입차 · 중복 없음 ' + JSON.stringify([m.missing, m.dups]));
// (S845-2 검토) 그날 안 도는 회전은 빼고 견줌 · 날짜 글자 꼴
m = cmp([row('a', '410AB (D1,D2)', ['출근', '출근']), row('b', '410AB (D1,D2,F3)', ['410A (D2,F3)', '휴무'])]);
t(!(m.dups[0] || []).length, '26 화면: 12/31 「410A (D2,F3)」 는 D2 하나(일부)라 전체 회전 기사와 중복 아님 ' + JSON.stringify(m.dups));
r = up('410AB (D1,D2)', "data.drivers.push({ id: 'D2', name: '기사나', loginId: 'main02', subIds: [], status: ST.ACTIVE, campId: 'C1', camp: '서초1캠프', baseRoute: '410AB', type: '고정', title: '' }); data.cells.D2 = { '2026-12-31': '410A (D2,F3)' };");
const b31 = r.rows.filter((x) => x[4] === 'main02' && x[0] === '2026-12-31')[0] || [];
t(b31[6] === 'D2', '27 업로드: 12/31 「410A (D2,F3)」 는 D2 로만 올라감 (그날 없는 F3 빠짐) ' + JSON.stringify(b31));
t(HP.rotOnC(c1, '2027. 1. 1').join() === 'D1,D2,F3' && HP.rotOnC(c1, new Date(2027, 0, 1)).join() === 'D1,D2,F3' && HP.rotOnC(c1, '2026. 12. 31').join() === 'D1,D2', '28 화면 rotOnC: Date · 「2027. 1. 1」 도 바르게');
t(J("campRotPlan_({ rotPlan: '2027. 1. 1 D1,D2,F3' })").from === '2027-01-01' &&J("campRotPlanText_({ rotPlan: '2027/1/1 f3' })") === '2027-01-01 F3', '29 시트에 「2027. 1. 1 D1,D2,F3」 처럼 적어도 읽음');
t(/회전 바뀌는 날 날짜를 넣어 주세요/.test(H) && !/const defRotArr = \(camp\) => defRotAt\(camp, 0\)/.test(H), '30 회전만 고르고 날짜 비우면 막음 · compute 바깥 0칸 고정 함수 없음');
t(/isCampRots\(d\.campId, dt\), bu = isUnits/.test(H), '32 (S845-3) 이슈 당일 연결 검사는 그날 도는 회전 기준');
t(/id="cmRpDate"/.test(H) && /data-cmrp="F3"/.test(H) && /f\.rotPlan = rd \?/.test(H) && /rotPlanOf\(c\)\.from\) \+ '부터/.test(H), '25 캠프 정보 수정 창에 「회전 바뀌는 날」 · 노선관리 캠프 정보에 「…부터」 표시');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
