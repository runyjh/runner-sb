// (S898) 회전 바뀌는 날: 이슈 창은 이슈 기간에 도는 회전 · 쿠팡 업로드 전체/일부 회전 줄 판정은 개수 말고 포함 여부
//  사용: node sbtest/ts898.js <runner-allinone 폴더>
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


// 1) 쿠팡 업로드: 그날 안 도는 회전(F3)이 섞인 줄을 개수만 보고 「전체 회전 줄」로 잡지 않기
const C = "{ id: 'C1', name: '서초1캠프', rot: 'D1,D2', rotPlan: '2027-01-01 D1,D2,F3' }";
const up = (c1, c2) => JSON.parse(ev(`(function () {
  var wk = ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02'];
  var mk = function (v) { var o = {}; wk.forEach(function (d) { o[d] = d === '2026-12-30' ? v : '휴무'; }); return o; };
  var drv = function (id, login, base) { return { id: id, name: id, loginId: login, subIds: [], status: ST.ACTIVE, campId: 'C1', camp: '서초1캠프', baseRoute: base, type: '고정', title: '' }; };
  var data = { camps: [${C}], routes: { C1: ['408A', '408B'] }, drivers: [drv('D1', 'main01', '408A'), drv('D2', 'main02', '408B')],
    dates: wk, issues: [], cells: { D1: mk('${c1}'), D2: mk('${c2}') }, pmRows: [] };
  var r = schBuildUpload_(data, { bizNo: '1', wave: 'WAVE1', target: '2026-12-27', maxDays: 7 });
  return JSON.stringify({ rows: r.weeks[0], missing: r.missing });
})()`));
const row = (r, id) => (r.rows.filter((x) => x[0] === '2026-12-30' && x[4] === id)[0] || []);
let r = up('서초1 408A(F3),408B(D1)', '서초1 408B');
t(row(r, 'main02')[6] === 'D1,D2' && row(r, 'main02')[7] === '408B' && row(r, 'main01')[7] === '408A', '1 12/30(D1,D2 도는 날) 「408A(F3),408B(D1)」 + 「408B」 → 408B 는 한 줄로만 올라감 (겹치지 않음) ' + JSON.stringify([row(r, 'main01').slice(6, 8), row(r, 'main02').slice(6, 8)]));
const GS = fs.readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
t(!/rr\.length >= all\.length/.test(GS) && !/rots\.length !== all\.length/.test(GS) && !/\(per\[rt\] \|\| rots\)\.length < all\.length/.test(GS), '1-2 업로드의 전체/일부 회전 줄 판정 3곳 모두 개수 비교 없음 (그날 회전을 다 덮는지로)');
r = up('서초1 408B (D1)', '서초1 408B');
t(row(r, 'main01')[6] === 'D1' && row(r, 'main02')[6] === 'D2', '2 보통 경우 그대로: 「408B (D1)」 + 「408B」 → D1 · D2');
r = up('서초1 408A', '서초1 408B');
t(row(r, 'main01')[6] === 'D1,D2' && row(r, 'main02')[6] === 'D1,D2' && !(r.missing || []).filter((x) => x[0] === '2026-12-30').length, '3 회전 안 적은 칸은 그날 회전 D1,D2 그대로');

// 2) 이슈 창: 창에 적힌 기간에 도는 회전
const H = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
const grab = (start, end) => { const i = H.indexOf(start); const j = H.indexOf(end, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + start); return H.slice(i, j + end.length); };
const helpers = grab('  function rotListOf(v)', "    const a = rotBaseOf(c); return ['D1', 'D2', 'F3'].filter((x) => a.includes(x) || p.rots.includes(x));\n  }");
const mr = grab('  const isMRots = (campId) =>', '\n') + grab('  const isCampRots = (campId, dt) =>', '\n');
const mk = (camp, today) => new Function('V', 'TODAY', helpers + "; rotToday = function () { return TODAY; }; const IS_ROTS = ['D1', 'D2', 'F3'], IS = { camps: [V.camp] }, $ = (k) => ({ value: V[k] || '' });" + mr + '; return { isMRots, isCampRots };')(camp, today);
const less = { id: 'C1', rot: 'D1,D2,F3', rotPlan: '2027-01-01 D1,D2' }, more = { id: 'C1', rot: 'D1,D2', rotPlan: '2027-01-01 D1,D2,F3' };
const at = (camp, today, a, b) => mk({ camp, '#isMDate': a, '#isMEnd': b }, today).isMRots('C1').join();
t(at(less, '2027-01-05', '2026-12-28', '2026-12-28') === 'D1,D2,F3', '4 회전이 준 캠프(1/1부터 D1,D2): 1/5에 12/28 이슈를 열면 그날 돌던 D1,D2,F3 (예전: D1,D2 → 「D1,D2 뺌」이 전체로 바뀜)');
t(at(less, '2027-01-05', '2027-01-03', '2027-01-04') === 'D1,D2', '5 바뀐 뒤 날짜 이슈는 D1,D2');
t(at(less, '2026-12-22', '2026-12-30', '2027-01-02') === 'D1,D2,F3' && at(more, '2026-12-22', '2026-12-30', '2027-01-02') === 'D1,D2,F3', '6 바뀌는 날을 걸친 기간은 앞뒤 합침');
t(at(more, '2026-12-22', '2026-12-25', '2026-12-25') === 'D1,D2' && at(more, '2026-12-22', '2027-01-01', '') === 'D1,D2,F3', '7 회전이 느는 캠프(서초1): 12/25 이슈는 D1,D2 만 · 1/1 이슈는 F3 까지');
t(at(more, '2026-12-22', '', '') === 'D1,D2,F3', '8 날짜가 비면 앞으로 도는 회전 모두');
t(/xr = xd && !x\.pm \? isMRots\(xd\.campId\) : IS_ROTS/.test(H) && /rots = isMNow\(d\);/.test(H) && /isLeftAfterCut\(src, isMNow\(d\)\)/.test(H) && (H.match(/isCutFit\(\);/g) || []).length === 3, '9 이슈 창 열기 · 회전 단추 · 칸에 남길 글자 모두 한 기준(isMNow) · 날짜/기사 바꾸거나 품앗이가 붙으면 안 도는 회전을 뺌');
// (S898-2) 검토 고침
t(at(less, '2027-01-08', '2027-01-05', '2026-12-20') === 'D1,D2', '10 종료일이 시작일보다 앞이면 종료일 회전은 안 합침');
const fit = (V, ISM) => { new Function('V', 'ISM', helpers + "; rotToday = function () { return '2026-12-22'; }; const IS_ROTS = ['D1', 'D2', 'F3'], IS = { camps: V.camps }, $ = (k) => ({ value: V[k] || '' }), isMDrvAt = () => isDrvOf(), isDrvOf = () => V.drv;" + mr + grab('  function isCutFit()', '\n') + grab('  function isMNow(d)', '\n') + '; isCutFit(); V.now = isMNow(V.drv);')(V, ISM); return ISM; };
const two = [less, { id: 'C2', rot: 'D1,D2,F3' }];
let m = fit({ camps: two, drv: { campId: 'C1' }, '#isMDate': '2027-01-02', '#isMEnd': '2027-01-02' }, { cut: ['F3'], cutU: ['408A'], cutRaw: '', pm: null });
t(!m.cut.length && !m.cutU.length, '11 「408A 의 F3 뺌」을 F3 안 도는 날로 옮기면 고른 것 모두 비움 (예전 고침: 노선만 남아 408A 전체 뺌이 됨) ' + JSON.stringify(m));
m = fit({ camps: two, drv: { campId: 'C1' }, '#isMDate': '2027-01-02', '#isMEnd': '2027-01-02' }, { cut: ['D1', 'F3'], cutU: ['408A'], cutRaw: '', pm: null });
t(m.cut.join() === 'D1' && m.cutU.join() === '408A', '12 일부만 빠지면 남은 회전 · 노선은 그대로');
const V3 = { camps: two, drv: { campId: 'C1' }, '#isMDate': '2027-01-02', '#isMEnd': '2027-01-02' };
m = fit(V3, { cut: ['F3'], cutU: ['408A'], cutRaw: '', pm: { campId: 'C2' } });
t(m.cut.join() === 'F3' && V3.now.join() === 'D1,D2,F3', '13 품앗이 이슈는 품앗이 캠프(C2 · 3회전)의 그날 회전 기준 — 기사 캠프가 D1,D2 여도 F3 유지');
m = fit({ camps: two, drv: { campId: 'C1' }, '#isMDate': '2026-12-28', '#isMEnd': '2026-12-28' }, { cut: [], cutU: ['408A'], cutRaw: '', pm: null });
t(m.cutU.join() === '408A', '14 처음부터 노선만 고른 것(전체 뺌)은 안 건드림');
m = fit(V3, { cut: ['F3'], cutU: ['408A'], cutRaw: '', pm: { campId: '' } });
t(m.cut.join() === 'F3' && m.cutU.join() === '408A' && V3.now.join() === 'D1,D2,F3', '15 (S898-3) 품앗이 캠프를 아직 모르면 3회전 기준 — 불러오기 전에 날짜를 건드려도 F3 를 안 지움');
t(/ISM\.pm = null; ISM\.cut = \[\]; ISM\.cutU = \[\]; ISM\.cutRaw = ''; \/\* \(S898-3\) 기사가/.test(H) && /\{ ISM\.pm = null; ISM\.cut = \[\]; ISM\.cutU = \[\]; ISM\.cutRaw = ''; \/\* \(S898-3\) 고른 품앗이가/.test(H), '16 (S898-3) 기사를 바꾸거나 고른 품앗이가 풀리면 뺀 물량 고른 것을 비움');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
