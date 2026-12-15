// (S714) 마감보고 물량조율 승인: 이슈 저장(adm_schIssueSave eodItem)과 한 번에 승인 · 제외 · 되돌리기 · 지워진 이슈 표시 · 메뉴 옆 숫자
//  사용: node sbtest/ts714.js <runner-allinone 폴더>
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
clock('2026-12-10T09:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['404D', '405AB', '406C'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_createDriver', [tok, { name: '김러너', loginId: 'adrv01', driverType: '고정', phone: '010-4000-2010', schCampId: C1, baseRoute: '404D' }]);
call('adm_createDriver', [tok, { name: '박하늘', loginId: 'bdrv01', driverType: '고정', phone: '010-4000-2011', schCampId: C1, baseRoute: '405AB' }]);
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TA = ev("createSession_('" + D['김러너'] + "', true).token"), TB = ev("createSession_('" + D['박하늘'] + "', true).token");
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
const cells = []; ['2026-12-08', '2026-12-09'].forEach((d) => { cells.push({ row: D['김러너'], date: d, value: '404D', old: '' }); cells.push({ row: D['박하늘'], date: d, value: '405AB', old: '' }); });
call('adm_schSave', [tok, cells]);
clock('2026-12-08T08:00:00');
t(call('api_eodSave', [TA, { date: '2026-12-08', qty: 220, items: [{ kind: '물량조율', route: '404D' }] }]).ok, '1 김러너 12/8 물량조율 404D');
t(call('api_eodSave', [TB, { date: '2026-12-08', qty: 300, items: [{ kind: '물량조율', route: '405B' }] }]).ok, '2 박하늘 12/8 물량조율 405B');
const itemOf = (name) => call('adm_eodDay', [tok, '2026-12-08']).items.find((x) => x.name === name);
const A = itemOf('김러너'), B = itemOf('박하늘');
// 마감 전에는 처리 못 함
const early = call('adm_schIssueSave', [tok, { driverId: D['김러너'], date: '2026-12-08', result: '물량조율', cut: 'D2', kind: '캠프요청', reason: 'x', eodItem: A.id, force: true }]);
t(!early.ok && /마감 뒤/.test(early.msg), '3 마감(20시) 전 승인 막음 · 이슈도 안 생김 ' + early.msg);
t(!call('adm_issueList', [tok, { from: '2026-12-08', to: '2026-12-08' }]).issues.length, '3b 이슈 0건');
t(call('adm_eodOn', [tok]).adjWait === 0, '4 메뉴 옆 숫자: 마감 전은 안 셈');
clock('2026-12-09T10:00:00');
t(call('adm_eodOn', [tok]).adjWait === 2, '5 마감 뒤 처리 대기 2건');
// 다른 기사로 저장하면 막음
const wrong = call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-08', result: '물량조율', cut: 'D2', kind: '캠프요청', reason: 'x', eodItem: A.id, force: true }]);
t(!wrong.ok && !call('adm_issueList', [tok, { from: '2026-12-08', to: '2026-12-08' }]).issues.length, '6 기사가 다르면 막음 · 이슈 안 생김 ' + wrong.msg);
const ok1 = call('adm_schIssueSave', [tok, { driverId: D['김러너'], date: '2026-12-08', result: '물량조율', cut: 'D2', kind: '캠프요청', reason: '마감보고', eodItem: A.id, force: true }]);
const A2 = itemOf('김러너');
t(ok1.ok && ok1.issue && A2.status === '승인' && A2.issueId === ok1.issue.id && A2.doneBy === '대표', '7 이슈 저장 = 승인 · 이슈ID 연결 ' + (ok1.msg || JSON.stringify(A2)));
t(call('adm_eodOn', [tok]).adjWait === 1, '8 처리 대기 1건으로 줄어듦');
// 기사는 승인된 줄을 못 지움 (원래 규칙)
// 제외
const no = call('adm_eodAdjSet', [tok, B.id, 'no']); const B2 = itemOf('박하늘');
t(no.ok && B2.status === '제외' && call('adm_eodOn', [tok]).adjWait === 0, '9 제외 → 처리 대기 0');
t(!call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-08', result: '물량조율', cut: 'D1', kind: '캠프요청', reason: 'x', eodItem: B.id, force: true }]).ok, '10 제외한 줄은 되돌리기 전엔 승인 못 함');
t(call('adm_eodAdjSet', [tok, B.id, 'undo']).ok && itemOf('박하늘').status === '대기', '11 되돌리기 → 대기');
t(!call('adm_eodAdjSet', [tok, B.id, 'undo']).ok, '12 대기 줄은 되돌리기 막음');
// 이슈 관리에서 지우면 화면에 표시
const del = call('adm_schIssueDel', [tok, ok1.issue.id]);
t(del.ok && itemOf('김러너').issueGone === true, '13 이슈를 지우면 「이슈 지워짐」 ' + (del.msg || ''));
t(call('adm_eodOn', [tok]).adjWait === 2, '13b 메뉴 숫자에 「이슈 지워짐」 줄도 (대기 1 + 지워짐 1) ' + call('adm_eodOn', [tok]).adjWait);
const ok2 = call('adm_schIssueSave', [tok, { driverId: D['김러너'], date: '2026-12-08', result: '물량조율', cut: 'D1', kind: '캠프요청', reason: '다시', eodItem: A.id, force: true }]);
const A3 = itemOf('김러너');
t(ok2.ok && A3.issueId === ok2.issue.id && !A3.issueGone, '14 다시 이슈 만들기 → 새 이슈로 연결');
t(!call('adm_eodAdjSet', [tok, A.id, 'no']).ok, '15 승인된 줄은 바로 제외 못 함 (되돌린 뒤)');
t(!call('adm_eodAdjSet', ['bad', A.id, 'undo']).ok, '16 관리자만');
// (S714-3) 메뉴 숫자: 승인했는데 이슈가 지워진 줄도 셈
const plain = call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-09', result: '미입차', kind: '질병', reason: 'x', force: true }]);
t(plain.ok, '17 마감보고와 무관한 이슈 저장은 그대로 ' + (plain.msg || ''));
// (S714 검토) 이미 승인(이슈 살아 있음)된 줄 다시 승인 막음 · 하루만
t(!call('adm_schIssueSave', [tok, { driverId: D['김러너'], date: '2026-12-08', result: '물량조율', cut: 'D2', kind: '캠프요청', reason: 'x', eodItem: A.id, force: true }]).ok, '18 승인된 줄(이슈 있음) 다시 승인 막음');
t(!call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-08', end: '2026-12-09', result: '물량조율', cut: 'D1', kind: '캠프요청', reason: 'x', eodItem: B.id, force: true }]).ok, '19 여러 날로는 승인 못 함');
// 같은 기사 · 같은 날 물량조율 두 줄: 두 번째 승인이 첫 이슈를 대신하면 첫 줄도 새 이슈로 따라감 (이슈 지워짐 번갈아 생기지 않음)
t(call('adm_schIssueDel', [tok, plain.issue.id]).ok, '19b 미입차 이슈 지움 (칸 되돌림)');
clock('2026-12-09T08:00:00');
t(call('api_eodSave', [TB, { date: '2026-12-09', qty: 100, items: [{ kind: '물량조율', route: '405A' }, { kind: '물량조율', route: '405B' }] }]).ok, '20 박하늘 12/9 물량조율 두 줄');
clock('2026-12-10T10:00:00');
const two = call('adm_eodDay', [tok, '2026-12-09']).items.filter((x) => x.name === '박하늘');
const i1 = call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-09', result: '물량조율', cut: '405A (D1)', kind: '캠프요청', reason: 'a', eodItem: two[0].id, force: true }]);
const i2 = call('adm_schIssueSave', [tok, { driverId: D['박하늘'], date: '2026-12-09', result: '물량조율', cut: '405AB (D1)', kind: '캠프요청', reason: 'b', eodItem: two[1].id, force: true }]);
const two2 = call('adm_eodDay', [tok, '2026-12-09']).items.filter((x) => x.name === '박하늘');
t(i1.ok && i2.ok && two2.every((x) => x.status === '승인' && x.issueId === i2.issue.id && !x.issueGone), '21 두 줄 모두 새 이슈 하나에 연결 ' + JSON.stringify(two2.map((x) => [x.issueId, x.issueGone])) + ' ' + (i1.msg || '') + (i2.msg || ''));
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
