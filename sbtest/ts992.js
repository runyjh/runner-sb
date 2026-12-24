// (S991) 마감보고 물량조율 자동 등록: 다른 기사에게 잘못 생기던 이슈 · 같은 날 두 줄 · 그날 칸 기준 뺀 물량 · 백업 기사
//  사용: node sbtest/ts992.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', STL_IDS_V2: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const clock = (s) => KDate.__setClock(() => Date.parse(s + '+09:00'));
clock('2026-12-21T09:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
[['일산5캠프', 'D1,D2,F3'], ['안양1캠프', 'D1,D2,F3'], ['군포1캠프', 'D1,D2']].forEach((c) => call('adm_campSave', [tok, { name: c[0], rot: c[1] }]));
const camps = {}; call('adm_routeAll', [tok]).camps.forEach((c) => { camps[c.name] = c.id; });
[['일산5캠프', '408AB'], ['안양1캠프', '724ABCD'], ['안양1캠프', '306CD'], ['안양1캠프', '723A'], ['군포1캠프', '212AB']].forEach((r) => call('adm_routeSave', [tok, { campId: camps[r[0]], code: r[1] }]));
const D = {}, TK = {};
[['임정', '일산5캠프', '408AB', '고정'], ['이용', '일산5캠프', '408A(D1),408B', '고정'], ['정순', '안양1캠프', '306CD', '고정'], ['정유', '안양1캠프', '723A', '고정'], ['임동', '안양1캠프', '백업', '백업'], ['군포', '안양1캠프', '백업', '백업']].forEach((d, i) => {
  const r = call('adm_createDriver', [tok, { name: d[0], loginId: 'drv9' + i, driverType: d[3], phone: '010-4000-20' + (10 + i), schCampId: camps[d[1]], baseRoute: d[2] }]); if (!r.ok) console.log(d[0], r.msg);
});
call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; TK[d.name] = ev("createSession_('" + d.id + "', true).token"); });
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
const day = '2026-12-22', put = (n, v, d) => ({ row: D[n], date: d || day, value: v, old: '' });
const sv = call('adm_schSave', [tok, [put('임정', '408A'), put('이용', '408B'), put('정순', '출근'), put('정유', '출근'), put('임동', '안양1 724ABCD'), put('군포', '군포1 212AB')]]);
const iss = (n, d) => call('adm_issueList', [tok, { from: '2026-12-22', to: '2026-12-31' }]).issues.filter((x) => x.driverId === D[n] && (!d || x.date === d));
const cell = (n, d) => ev("schCellsOf_('" + D[n] + "', ['" + (d || day) + "'])['" + (d || day) + "']");
const its = (n) => call('adm_eodDay', [tok, day]).items.filter((x) => x.name === n);
t(sv.ok && !iss('이용').length && !iss('임정').length, '0 나눠 뛰는 날(408A · 408B)은 이슈 없음');
clock('2026-12-22T08:00:00');
const rep = (n, rs) => { const r = call('api_eodSave', [TK[n], { date: day, qty: 200, items: rs.map((x) => ({ kind: '물량조율', route: x })) }]); t(r.ok, '0 ' + n + ' 보고 ' + (r.msg || '')); };
rep('임정', ['408A']); clock('2026-12-22T08:01:00'); rep('정유', ['723A']); rep('정순', ['306C', '306D']); rep('임동', ['724C']); rep('군포', ['212A']);
clock('2026-12-22T20:00:00');
const r = JSON.parse(ev('JSON.stringify(eodAdjAutoTick_())'));
t(r.n === 6 && r.ok === 5 && r.need === 1, '1 여섯 줄 중 다섯 등록 ' + JSON.stringify(r));
t(!iss('이용').length && cell('이용') === '408B', '2 원래 408B 만 뛰는 기사에게 이슈가 생기지 않음 ' + JSON.stringify(iss('이용').map((x) => [x.kind, x.cut])));
const I = iss('임정');
t(I.length === 1 && I[0].cut === '408A (D1)' && I[0].kind === '물량조율' && cell('임정') === '408A (D2,F3)' && its('임정')[0].issueId === I[0].id && !its('임정')[0].issueGone, '3 보고한 기사 이슈는 남고 뺀 물량은 그날 칸에서 뺀 408A (D1) 만 ' + JSON.stringify([I.map((x) => [x.kind, x.cut]), cell('임정')]));
const J = iss('정순'), ji = its('정순');
t(J.length === 1 && J[0].cut === 'D1' && cell('정순') === '306CD (D2,F3)' && ji.length === 2 && ji.every((x) => x.status === '승인' && x.issueId === J[0].id && x.auto === '자동 등록'), '4 같은 날 두 줄 → 이슈 하나에 둘 다 ' + JSON.stringify([J.map((x) => x.cut), cell('정순'), ji.map((x) => [x.route, x.status, x.auto])]));
const B = iss('임동');
t(B.length === 1 && B[0].cut === '724C (D1)' && cell('임동') === '안양1 724ABD,724C(D2,F3)', '5 백업 기사 칸도 등록 ' + JSON.stringify([B.map((x) => x.cut), cell('임동'), its('임동').map((x) => x.auto)]));
t(!iss('군포').length && cell('군포') === '군포1 212AB' && /^확인 필요/.test(its('군포')[0].auto), '6 회전 수가 다른 캠프 칸은 그대로 확인 필요 ' + its('군포')[0].auto);
// 같은 캠프 다른 칸을 고쳐도 그대로
call('adm_schSave', [tok, [{ row: D['정유'], date: day, value: '723A', old: cell('정유') }]]);
t(iss('임정').length === 1 && !iss('이용').length && iss('정순').length === 1 && iss('임동').length === 1, '7 다른 칸을 고쳐 다시 봐도 이슈 그대로');
// 지우면 칸이 돌아옴
['임정', '정순', '임동'].forEach((n) => { const x = call('adm_schIssueDel', [tok, iss(n)[0].id]); t(x.ok, '8 ' + n + ' 이슈 지움 ' + (x.msg || '')); });
t(cell('임정') === '408A' && cell('정순') === '출근' && cell('임동') === '안양1 724ABCD' && !iss('이용').length && !iss('임정').length, '9 칸이 원래대로 · 새 이슈 없음 ' + [cell('임정'), cell('정순'), cell('임동')]);
// 사람이 물량조율 이슈를 직접 등록해도 같음 · 정말 덜 뛰면 생김
call('adm_schSave', [tok, [put('임정', '408A', '2026-12-29'), put('이용', '408B', '2026-12-29')]]);
t(call('adm_schIssueSave', [tok, { driverId: D['임정'], date: '2026-12-29', result: '물량조율', cut: '408A (D1)', kind: '물량조율', reason: '직접' }]).ok && iss('임정', '2026-12-29').length === 1 && !iss('이용', '2026-12-29').length, '10 손으로 등록한 물량조율도 그 기사 이슈 하나만');
call('adm_schSave', [tok, [put('이용', '출근', '2026-12-30')]]);
call('adm_schSave', [tok, [{ row: D['이용'], date: '2026-12-30', value: '408B', old: '출근' }]]);
t(iss('이용', '2026-12-30').length === 1 && iss('이용', '2026-12-30')[0].cut === '408A (D1)', '11 아무도 안 맡은 날 스스로 줄이면 예전처럼 이슈');
// (검토 고침) 백업 기사 노선 · 메모 섞인 칸 · 칸을 직접 고친 경우
const d2 = '2026-12-28', d3 = '2026-12-31', rep2 = (n, d, L) => { const x = call('api_eodSave', [TK[n], { date: d, qty: 200, items: L.map((y) => ({ kind: '물량조율', route: y[0], qty: y[1] })) }]); if (!x.ok) t(false, '보고 ' + n + ' ' + x.msg); };
const its2 = (n, d) => call('adm_eodDay', [tok, d]).items.filter((x) => x.name === n), tick = () => JSON.parse(ev('JSON.stringify(eodAdjAutoTick_())'));
clock(d2 + 'T08:00:00');
call('adm_schSave', [tok, [put('정순', '출근', d2), put('임동', '안양1 724A', d2), put('정유', '723A OK', d2)]]);
rep2('정순', d2, [['306C', 30], ['306D', 20]]); rep2('임동', d2, [['724A', 15]]); rep2('정유', d2, [['723A', 5]]);
clock(d2 + 'T20:00:00'); tick();
const J2 = iss('정순', d2), B2 = iss('임동', d2);
t(J2.length === 1 && J2[0].cut === 'D1' && cell('정순', d2) === '306CD (D2,F3)', '12 두 줄 → 이슈 하나 ' + JSON.stringify(J2.map((x) => x.cut)));
t(B2.length === 1 && B2[0].cut === '724A (D1)' && cell('임동', d2) === '안양1 724A (D2,F3)', '13 백업 기사는 노선 하나여도 노선까지 적음 ' + JSON.stringify([B2.map((x) => [x.cut, x.qty]), cell('임동', d2)]));
t(B2.length === 1 && its2('임동', d2).every((x) => x.status === '승인' && x.issueId === B2[0].id), '14 보고 줄이 그 이슈에 이어짐 ' + JSON.stringify(its2('임동', d2).map((x) => [x.status, x.auto])));
t(!iss('정유', d2).some((x) => x.kind === '물량조율') && cell('정유', d2) === '723A OK' && /^확인 필요/.test(its2('정유', d2)[0].auto), '15 메모가 섞인 칸은 덮지 않고 확인 필요 ' + its2('정유', d2).map((x) => x.auto) + ' · ' + cell('정유', d2));
call('adm_schSave', [tok, [put('임정', '408A', d3), put('이용', '408B', d3)]]);
call('adm_schSave', [tok, [{ row: D['임정'], date: d3, value: '408A (D2,F3)', old: '408A' }]]);
t(iss('임정', d3).length === 1 && !iss('이용', d3).length, '16 스케줄 칸을 직접 고쳐 줄여도 다른 기사에게 이슈가 안 생김 ' + JSON.stringify([iss('임정', d3).map((x) => x.cut), iss('이용', d3).map((x) => [x.kind, x.cut])]));
{ // (S992) 띄어 적은 메모 · 60자 넘는 뺀 물량은 확인 필요
  const d = '2027-01-08'; clock(d + 'T08:00:00');
  const many = '안양1 ' + Array.from({ length: 10 }, (x, i) => (301 + i) + (i ? 'A' : 'A(D2,F3)')).join(','), M = Array.from({ length: 10 }, (x, i) => (301 + i) + 'A');
  M.forEach((c) => call('adm_routeSave', [tok, { campId: camps['안양1캠프'], code: c }]));
  call('adm_schSave', [tok, [put('임동', '안양1 724A CD', d), put('군포', many, d)]]);
  rep2('임동', d, [['724A']]); rep2('군포', d, M.map((c) => [c])); clock(d + 'T20:00:00'); tick(); tick();
  t(cell('임동', d) === '안양1 724A CD' && /^확인 필요/.test(its2('임동', d)[0].auto), '17 띄어 적은 메모는 덮지 않음 ' + cell('임동', d) + ' · ' + its2('임동', d)[0].auto);
  const gc = cell('군포', d); t(!/미입차/.test(gc) && /302A\(D2,F3\)/.test(gc) && M.every((c) => gc.indexOf(c.slice(0, 3)) >= 0), '18 노선이 아주 많아도 노선 전체가 빠지지 않음 ' + gc + ' · ' + JSON.stringify(its2('군포', d).map((x) => x.auto).slice(-2)));
}
console.log(bad ? '문제 ' + bad + '개' : '모두 통과');
process.exit(bad ? 1 : 0);
