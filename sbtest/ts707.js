// (S161) 치명 오류 점검: 스케줄 칸 저장(adm_schCellApply)은 맨 앞에서 관리자 로그인을 확인
//  사용: node sbtest/ts161.js <runner-allinone 폴더>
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
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-11-20T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
// (S707) '이슈 아님'으로 지운 칸을 칸 글자 그대로 이슈로 다시 등록 → 이슈가 다시 생기고 사유가 채워짐
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_createDriver', [tok, { name: '기사A', loginId: 'adrv01', driverType: '고정', phone: '010-4000-2010', schCampId: C1, baseRoute: '212A' }]);
const id = call('adm_listDrivers', [tok]).rows[0].id;
const D = '2026-11-25', V = '212A (D1)';
const issOf = () => J("schIssues_().filter(function (x) { return x.driverId === '" + id + "' && x.date === '" + D + "' && x.kind !== '지시'; }).map(function (x) { return { id: x.id, result: x.result, kind: x.kind, reason: x.reason }; })");
call('adm_schSave', [tok, [{ row: id, date: D, value: V, old: '' }]]);
ok(issOf().length === 1 && issOf()[0].result === '물량조율', '1 회전 줄인 칸 → 물량조율 이슈 생김');
const r2 = call('adm_schCellApply', [tok, { row: id, date: D, value: V, old: V, noIss: true }]);
ok(r2.ok && issOf().length === 0, '2 이슈 아님 → 이슈 지워짐');
ok(J("schNoIss_()")[id + '|' + D] === V, '2-1 이슈 아님 기억됨');
const r3 = call('adm_schCellApply', [tok, { row: id, date: D, value: V, old: V, issue: { result: '물량조율', kind: '기타', reason: '알바교육', sub: '', subWho: '' } }]);
const now = issOf();
ok(r3.ok && now.length === 1 && now[0].kind === '기타' && now[0].reason === '알바교육', '3 같은 칸 그대로 이슈 다시 등록 → 이슈 생기고 사유 기타 · 내용 저장 ' + JSON.stringify(now));
ok((r3.issues || []).some((x) => x.id === (now[0] || {}).id && x.kind === '기타'), '3-1 화면에 돌려준 이슈도 사유 채워진 것');
ok(!(id + '|' + D in J("schNoIss_()")), '3-2 이슈 아님 기억 풀림');
ok(!r3.warn, '3-3 경고 없음');
// 다시 저장해도 이슈가 둘로 늘지 않음
const r4 = call('adm_schCellApply', [tok, { row: id, date: D, value: V, old: V, issue: { result: '물량조율', kind: '개인사정', reason: '', sub: '', subWho: '' } }]);
ok(r4.ok && issOf().length === 1 && issOf()[0].kind === '개인사정', '4 한 번 더 고쳐도 이슈 1건 · 사유 바뀜');
// 담당 노선 다 타는 칸에 물량조율 이슈를 보내면 → 만들지 않고 경고
call('adm_schSave', [tok, [{ row: id, date: '2026-11-27', value: '212A', old: '' }]]);
const r5 = call('adm_schCellApply', [tok, { row: id, date: '2026-11-27', value: '212A', old: '212A', issue: { result: '물량조율', kind: '기타', reason: 'x', sub: '', subWho: '' } }]);
ok(r5.ok && !!r5.warn && J("schIssues_().filter(function (x) { return x.date === '2026-11-27'; }).length") === 0, '5 이슈가 될 수 없는 칸 → 이슈 없음 + 경고 ' + r5.warn);
// 못 만들면 '이슈 아님' 기억은 그대로 (2차: 리뷰 반영)
ev("schNoIssAdd_([{ row: '" + id + "', date: '2026-11-27', value: '212A' }]); 1");
const r6 = call('adm_schCellApply', [tok, { row: id, date: '2026-11-27', value: '212A', old: '212A', issue: { result: '물량조율', kind: '기타', reason: 'x', sub: '', subWho: '' } }]);
ok(r6.ok && !!r6.warn && J("schNoIss_()")[id + '|2026-11-27'] === '212A', '6 이슈를 못 만들면 이슈 아님 기억 되돌림');
// 여러 날 → 다시 만들기 하지 않고 안내
const r7 = call('adm_schCellApply', [tok, { row: id, date: '2026-11-28', end: '2026-11-29', value: '', old: '', issue: { result: '물량조율', kind: '기타', reason: 'x', sub: '', subWho: '' } }]);
ok(r7.ok && /여러 날짜/.test(r7.warn || ''), '7 여러 날: 안내 ' + r7.warn);
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
