// (S847) 마감보고 물량조율 자동 이슈 등록 (5분 예약 작업 eodAdjAutoTick_)
//  사용: node sbtest/ts847.js <runner-allinone 폴더>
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
['404D', '405AB', '406C', '407AB'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_createDriver', [tok, { name: '김러너', loginId: 'adrv01', driverType: '고정', phone: '010-4000-2010', schCampId: C1, baseRoute: '404D' }]);
call('adm_createDriver', [tok, { name: '박하늘', loginId: 'bdrv01', driverType: '고정', phone: '010-4000-2011', schCampId: C1, baseRoute: '405AB' }]);
call('adm_createDriver', [tok, { name: '최한길', loginId: 'cdrv01', driverType: '고정', phone: '010-4000-2012', schCampId: C1, baseRoute: '406C' }]);
call('adm_createDriver', [tok, { name: '정바다', loginId: 'ddrv01', driverType: '고정', phone: '010-4000-2013', schCampId: C1, baseRoute: '407AB' }]);
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TK = {}; ['김러너', '박하늘', '최한길', '정바다'].forEach((n) => { TK[n] = ev("createSession_('" + D[n] + "', true).token"); });
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
const cells = []; ['2026-12-08', '2026-12-09'].forEach((d) => { cells.push({ row: D['김러너'], date: d, value: '404D', old: '' }); cells.push({ row: D['박하늘'], date: d, value: '405AB', old: '' }); cells.push({ row: D['최한길'], date: d, value: '406C (D1)', old: '' }); cells.push({ row: D['정바다'], date: d, value: '407AB', old: '' }); });
call('adm_schSave', [tok, cells]);

const tick = () => ev('JSON.stringify(eodAdjAutoTick_())');
const items = (d) => call('adm_eodDay', [tok, d || '2026-12-08']).items;
const it = (n, d) => items(d).find((x) => x.name === n);
const iss = (n) => call('adm_issueList', [tok, { from: '2026-12-08', to: '2026-12-09' }]).issues.filter((x) => !n || x.driverId === D[n]);
clock('2026-12-08T08:00:00');
['김러너', '박하늘', '최한길', '정바다'].forEach((n, i) => t(call('api_eodSave', [TK[n], { date: '2026-12-08', qty: 200, items: [{ kind: '물량조율', route: ['404D', '405B', '406C', '407A'][i] }] }]).ok, '0 ' + n + ' 물량조율 보고'));
// 정바다는 그날 이미 다른 이슈(병가 아님 · 물량조율 405B D2)가 있음
clock('2026-12-08T09:00:00');
const pre = call('adm_schIssueSave', [tok, { driverId: D['정바다'], date: '2026-12-08', result: '물량조율', cut: '407B (D2)', kind: '물량조율', reason: '미리', force: true }]);
t(pre.ok, '0b 정바다 다른 이슈 미리 ' + (pre.msg || ''));
clock('2026-12-08T19:55:00');
let r = JSON.parse(tick());
t(r.n === 0 && iss('김러너').length === 0, '1 마감(20시) 전에는 자동 등록 안 함 ' + JSON.stringify(r));
clock('2026-12-08T20:05:00');
r = JSON.parse(tick());
t(r.n === 4 && r.ok === 2 && r.need === 2, '2 마감 뒤: 4줄 중 2건 등록 · 2건 확인 필요 ' + JSON.stringify(r));
const A = it('김러너'), IA = iss('김러너');
t(A.status === '승인' && A.auto === '자동 등록' && A.doneBy === '자동(마감보고)' && IA.length === 1 && IA[0].cut === 'D1' && IA[0].result === '물량조율' && A.issueId === IA[0].id, '3 김러너 404D → 이슈 물량조율 D1 · 자동 등록 ' + JSON.stringify([A, IA]));
const IB = iss('박하늘');
t(it('박하늘').status === '승인' && IB.length === 1 && IB[0].cut === '405B (D1)', '4 박하늘 405AB 칸 → 405B (D1) ' + JSON.stringify(IB.map((x) => x.cut)));
const C = it('최한길');
t(C.status === '대기' && /^확인 필요: 회전이 하나뿐/.test(C.auto) && !iss('최한길').some((i) => /자동\(마감보고\)/.test(i.by)), '5 회전 하나뿐(406C D1) → 확인 필요 · 자동 이슈 없음 ' + C.auto);
const Dd = it('정바다');
t(Dd.status === '대기' && /^확인 필요: 그날 다른 이슈/.test(Dd.auto) && iss('정바다').length === 1 && iss('정바다')[0].by === '대표', '6 그날 다른 이슈 → 확인 필요 · 원래 이슈 그대로 ' + Dd.auto);
t(call('adm_eodOn', [tok]).adjWait === 2, '7 메뉴 숫자 = 확인 필요 2');
r = JSON.parse(tick());
t(r.n === 0 && iss('김러너').length === 1, '8 다시 돌아도 두 번 만들지 않음 · 확인 필요 줄도 다시 안 함 ' + JSON.stringify(r));
// 사람이 확인 필요 줄을 직접 처리
const man = call('adm_schIssueSave', [tok, { driverId: D['최한길'], date: '2026-12-08', result: '물량조율', cut: '406C (D1)', kind: '물량조율', reason: '확인', eodItem: C.id, force: true }]);
t(man.ok && it('최한길').status === '승인' && it('최한길').doneBy === '대표', '9 확인 필요 줄은 [이슈 만들기]로 승인 ' + (man.msg || ''));
// 자동 등록 되돌리기 → 다시 자동으로 만들지 않음
t(call('adm_eodAdjSet', [tok, A.id, 'undo']).ok && it('김러너').status === '대기' && it('김러너').auto === '되돌림', '10 자동 등록 되돌리기 → 대기 · 되돌림 표시');
r = JSON.parse(tick());
t(r.n === 0 && it('김러너').status === '대기', '11 되돌린 줄은 다시 자동 등록 안 함');
// 켠 날 전 · 7일 넘은 근무일은 안 함
clock('2026-12-09T08:00:00');
t(call('api_eodSave', [TK['박하늘'], { date: '2026-12-09', qty: 200, items: [{ kind: '물량조율', route: '405A' }] }]).ok, '12 박하늘 12/9 보고');
t(call('api_eodSave', [TK['김러너'], { date: '2026-12-09', qty: 200, items: [{ kind: '물량조율', route: '404D' }] }]).ok, '12b 김러너 12/9 보고');
ev("PropertiesService.getScriptProperties().setProperty('EOD_AUTO_FROM', '2026-12-10'); 1");
clock('2026-12-09T21:00:00');
r = JSON.parse(tick());
t(r.n === 0 && it('박하늘', '2026-12-09').status === '대기', '13 켠 날(12/10) 전 근무일은 안 함 ' + JSON.stringify(r));
const K9 = it('김러너', '2026-12-09');
t(call('adm_eodAdjSet', [tok, K9.id, 'no']).ok && call('adm_eodAdjSet', [tok, K9.id, 'undo']).ok && it('김러너', '2026-12-09').auto === '되돌림', '13b 사람이 제외했다 되돌린 줄도 「되돌림」 (자동 안 함)');
ev("PropertiesService.getScriptProperties().setProperty('EOD_AUTO_FROM', '2026-12-01'); 1");
clock('2026-12-16T21:00:00');
r = JSON.parse(tick());
t(r.n === 0, '14 오늘 포함 7일 넘은 근무일(12/16 기준 12/9)은 안 함 ' + JSON.stringify(r));
clock('2026-12-15T21:00:00');
r = JSON.parse(tick());
t(r.n === 1 && r.ok === 1 && it('김러너', '2026-12-09').status === '대기' && it('박하늘', '2026-12-09').auto === '자동 등록', '15 7일째(12/15 기준 12/9)는 등록 · 되돌림 줄은 그대로 ' + JSON.stringify(r));
// 메뉴가 꺼져 있으면 안 함
call('adm_appCfgSet', [tok, { menu: { eod: false } }]);
t(JSON.parse(tick()).n === 0, '16 마감보고 메뉴 끔 → 안 함');
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
const ovl = ev("(function(){ schIssues_ = function(){ return [{ driverId: 'X1', kind: '질병', result: '', mi: false, date: '2026-12-08', end: '2026-12-08', pm: { j: 'PJ9' } }]; }; return JSON.stringify(eodAutoOverlap_('X1', '2026-12-08')); })()");
t(/PJ9/.test(ovl), '16b 그날 품앗이 · 결과 없는 기록 이슈도 겹침으로 봄 ' + ovl);
// 품앗이 노선: 뺀 물량은 그 품앗이 회전 · 미수행 표시
const plan = JSON.parse(ev("(function(){ pmDoneOf_ = function(){ return [{ id: 'PJ1', route: '527AB', rot: '', campId: '" + C1 + "', nopay: null }]; }; return JSON.stringify(eodAutoPlan_(driverById_('" + D['김러너'] + "'), { route: '527B', date: '2026-12-08' })); })()"));
t(plan.pmJob === 'PJ1' && plan.cut === '527B (D1)', '17 품앗이 노선 → 그 품앗이 · 527B (D1) ' + JSON.stringify(plan));
const plan1 = ev("(function(){ pmDoneOf_ = function(){ return [{ id: 'PJ1', route: '527B', rot: '527B(D1)', campId: '" + C1 + "', nopay: null }]; }; try { eodAutoPlan_(driverById_('" + D['김러너'] + "'), { route: '527B', date: '2026-12-08' }); return 'no'; } catch (e) { return e.message; } })()");
t(/하나뿐/.test(plan1), '17b 품앗이 회전이 하나뿐 → 확인 필요 ' + plan1);
const plan2 = ev("(function(){ pmDoneOf_ = function(){ return [{ id: 'PJ1', route: '527B', rot: '', campId: '" + C1 + "', nopay: { st: '정함' } }]; }; try { eodAutoPlan_(driverById_('" + D['김러너'] + "'), { route: '527B', date: '2026-12-08' }); return 'no'; } catch (e) { return e.message; } })()");
t(/이미 정해져/.test(plan2), '18 미수행 금액을 이미 정한 품앗이 → 확인 필요 ' + plan2);

// 저장 도중 예외(사용자 안내가 아닌 오류) → 「저장 도중 멈춤」으로 남김 · 다음 줄은 계속
call('adm_schSave', [tok, [{ row: D['정바다'], date: '2026-12-15', value: '407AB', old: '' }]]);
clock('2026-12-15T08:00:00');
t(call('api_eodSave', [TK['정바다'], { date: '2026-12-15', qty: 200, items: [{ kind: '물량조율', route: '407A' }] }]).ok, '19 정바다 12/15 보고');
clock('2026-12-15T21:00:00');
const r19 = JSON.parse(ev("(function(){ schIssueSave_ = function(){ throw new Error('DB 끊김'); }; return JSON.stringify(eodAdjAutoTick_()); })()"));
const J = it('정바다', '2026-12-15');
t(r19.need === 1 && J.status === '대기' && /^확인 필요: 저장 도중 멈춤/.test(J.auto), '20 저장 도중 예외 → 확인 필요 · 저장 도중 멈춤 ' + J.auto);
// 승인까지 됐는데 표식이 빈 줄 → 다음 예약 작업이 표식만 채움
ev("(function(){ const x = readAll_(SH.EODI).filter(function (o) { return o.date === '2026-12-15'; })[0]; writeFields_(SH.EODI, x._row, { status: EOD_ST.OK, doneBy: '자동(마감보고)', auto: '' }); return 1; })()");
tick();
t(it('정바다', '2026-12-15').auto === '자동 등록', '21 승인 + 표식 없음 → 표식 채움');
console.log(bad ? '문제 ' + bad + '개' : '모두 통과');
process.exit(bad ? 1 : 0);
