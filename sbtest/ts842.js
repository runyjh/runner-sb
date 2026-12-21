// (S842) 스케줄 변경 알림: 고친 날 기준 이번 주 · 다음 주(기본) 날짜만 알림 · 그보다 먼 날짜를 미리 바꾼 건 그 주가 와도 안 띄움
//  사용: node sbtest/ts842.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=', SEEN_SCH_RESET: 'done' }); // 운영은 이미 한 번 비움(S64)
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
let bad = 0; const ok = (c, m) => { if (c) console.log('OK   ' + m); else { bad++; console.log('FAIL ' + m); } };
const clock = (iso, hm) => KDate.__setClock(() => Date.parse(iso + 'T' + (hm || '10:00') + ':00+09:00'));
clock('2026-12-21');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
let tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const CAMP = call('adm_routeAll', [tok]).camps[0].id;
call('adm_routeSave', [tok, { campId: CAMP, code: '212A' }]);
call('adm_createDriver', [tok, { name: '기사갑', loginId: 'drva01', driverType: '고정', phone: '010-4000-2003', schCampId: CAMP, baseRoute: '212A' }]);
const A = J("readAll_(SH.DRIVERS).filter(function(d){return d.name==='기사갑';})[0].id");
const tk = () => ev("createSession_('" + A + "', true).token");
const TW = '2026-12-24', NW = '2026-12-30', FAR = '2027-01-06', FAR2 = '2027-01-13';
// 처음 칸 채우기 (12/14 · 빈칸에 처음 넣은 건 변경 기록 아님)
clock('2026-12-14');
call('adm_schSave', [tok, [TW, NW, FAR, FAR2].map((d) => ({ row: A, date: d, value: '출근', old: '' }))]);
// 12/21(월) 세 칸을 바꿈
clock('2026-12-21');
tok = fresh().__sbLogin('boss', true).token;
const sv = call('adm_schSave', [tok, [TW, NW, FAR, FAR2].map((d) => ({ row: A, date: d, value: '휴무', old: '출근' }))]);
ok(sv && sv.ok !== false, '0 바꾸기 저장 (' + (sv && sv.msg || 'ok') + ')');
const recs = J("readAll_(SH.SEEN).filter(function(o){return o.kind===SEEN_KIND.SCH;}).map(function(o){return o.key;}).sort()");
ok(JSON.stringify(recs) === JSON.stringify([TW, NW, FAR, FAR2]), '1 네 칸 모두 기록은 남음 (' + recs + ')');
ok(J('schAlertCfg_(true).ahead') === '2', '2 기본 = 다음 주까지');
const dates = (r) => (r.changes || []).map((c) => c.date).join(',');
clock('2026-12-21', '11:00');
let r = call('api_seen', [tk(), []]);
ok(dates(r) === TW, '3 12/21: 이번 주 변경만 앱에 뜸 (' + dates(r) + ')');
let L = call('adm_seenList', [tok]).rows.filter((x) => x.k === 'sch');
const by = (k) => L.filter((x) => x.key === k)[0] || {};
ok(!by(TW).skip && by(NW).skip === 1 && !by(NW).never && by(NW).from === '2026-12-27' && by(FAR).skip === 1 && by(FAR).never === 1, '4 관리자 목록: 다음 주 = 아직 안 보냄(12/27부터) · 먼 날짜 = 알림 안 함 (' + JSON.stringify([by(NW), by(FAR)].map((x) => [x.skip, x.never, x.from])) + ')');
const ak = call('api_seenAck', [tk(), []]);
ok(ak.ok && ak.n === 1, '4-2 날짜 없이 「전부 확인」은 앱에 뜬 이번 주 것만 (n=' + ak.n + ')');
// 다음 주가 옴
clock('2026-12-28');
r = call('api_seen', [tk(), []]);
ok(dates(r) === TW + ',' + NW || dates(r) === NW, '5 12/28: 다음 주였던 변경이 이제 뜸 (' + dates(r) + ')');
ok(dates(r).indexOf(FAR) < 0, '6 12/28: 먼 날짜 변경은 안 뜸');
// 1/6 이 있는 주가 와도 안 뜸
clock('2027-01-04');
r = call('api_seen', [tk(), []]);
ok(dates(r).indexOf(FAR) < 0, '7 1/4: 그 주가 와도 먼 날짜 변경은 안 뜸 (' + dates(r) + ')');
const rm = J("(function(){ var a=[]; try { var x = seenRemindMap_(); a.push(JSON.stringify(x)); } catch(e){} return a; })()");
ok(String(rm).indexOf(FAR) < 0, '8 다시 알림 대상에도 없음');
// 그 주에 다시 바꾸면 알림
tok = fresh().__sbLogin('boss', true).token;
call('adm_schSave', [tok, [{ row: A, date: FAR, value: '출근(오후)', old: '휴무' }]]);
clock('2027-01-04', '11:00');
r = call('api_seen', [tk(), []]);
ok(dates(r).indexOf(FAR) >= 0, '9 1/4 에 1/6 칸을 다시 바꾸면 뜸 (' + dates(r) + ')');
// 먼 날짜를 미리 바꿨다가 그 주에 원래 값으로 되돌림 → 되돌림으로 닫지 않고 새 변경으로 알림
clock('2027-01-11');
tok = fresh().__sbLogin('boss', true).token;
call('adm_schSave', [tok, [{ row: A, date: FAR2, value: '출근', old: '휴무' }]]);
clock('2027-01-11', '11:00');
r = call('api_seen', [tk(), []]);
const c2 = (r.changes || []).filter((c) => c.date === FAR2)[0];
ok(c2 && c2.old === '휴무' && c2.value === '출근', '9-2 먼 날짜 변경을 그 주에 되돌리면 「휴무 → 출근」으로 뜸 (' + JSON.stringify(c2) + ')');
// 1분 작업이 늦게 돌아도 고친 시각 기준
clock('2027-01-17', '00:05');
ev("seenSchChanges_({ name: '시험' }, [{ row: '" + A + "', date: '2027-01-30', value: '휴무', old: '출근' }], '2027-01-16 23:59:00'); 1");
const at3 = J("readAll_(SH.SEEN).filter(function(o){return o.kind===SEEN_KIND.SCH && o.key==='2027-01-30';}).map(function(o){return o.at;})");
ok(at3.length === 1 && at3[0] === '2027-01-16 23:59:00', '9-3 미뤄 둔 기록은 고친 시각으로 (' + at3 + ')');
ok(J("seenMadeOk_({ key: '2027-01-30', at: '2027-01-16 23:59:00' })") === false, '9-4 토요일 밤에 고친 2주 뒤 날짜 = 알림 안 함');
// 규칙 단위
const U = J("[seenMadeOk_({key:'2026-12-26',at:'2026-12-21 10:00:00'}), seenMadeOk_({key:'2027-01-02',at:'2026-12-21 10:00:00'}), seenMadeOk_({key:'2027-01-03',at:'2026-12-21 10:00:00'}), seenMadeOk_({key:'2027-01-03',at:'2026-12-26 10:00:00'}), seenMadeOk_({key:'2027-01-10',at:'2026-12-26 10:00:00'}), seenMadeOk_({key:'2027-03-01',at:''})]");
ok(JSON.stringify(U) === JSON.stringify([true, true, false, false, false, true]), '10 다음 주 토요일까지 · 그 다음 일요일부터 안 됨 · 토요일(12/26)에 고치면 다음 주 = 12/27~1/2 · 고친 시각 없으면 알림 (' + U + ')');
ev("appSetPut_('schAlert', JSON.stringify({ ahead: '1', win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' })); _schAl = null; 1");
const U1 = J("[seenMadeOk_({key:'2026-12-26',at:'2026-12-21 10:00:00'}), seenMadeOk_({key:'2026-12-27',at:'2026-12-21 10:00:00'}), seenMadeOk_({key:'2026-12-27',at:'2026-12-26 10:00:00'})]");
ok(JSON.stringify(U1) === JSON.stringify([true, false, true]), '11 「이번 주만」: 토요일까지 · 토요일에 고친 일요일(내일)은 포함 (' + U1 + ')');
ev("appSetPut_('schAlert', JSON.stringify({ ahead: 'all', win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' })); _schAl = null; 1");
ok(J("seenMadeOk_({key:'2027-06-01',at:'2026-12-21 10:00:00'})") === true, '12 「날짜 상관없이」 = 예전처럼');
// 설정 저장
tok = fresh().__sbLogin('boss', true).token;
let s1 = call('adm_appCfgSet', [tok, { schAlert: { ahead: '1', win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' } }]);
ok(s1.ok && s1.schAlert && s1.schAlert.ahead === '1', '13 설정 저장 ahead=1 (' + JSON.stringify(s1.schAlert || s1.msg) + ')');
let s2 = call('adm_appCfgSet', [tok, { schAlert: { win: '7', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' } }]);
ok(s2.ok && s2.schAlert.ahead === '1' && s2.schAlert.win === '7', '14 예전 화면(ahead 없음)이 저장해도 지금 값 유지');
let s3 = call('adm_appCfgSet', [tok, { schAlert: { ahead: '9', win: 'week', push: '1', quiet: 10, rmOn: true, rmHm: '18:05' } }]);
ok(s3.ok === false, '15 이상한 값은 막음 (' + s3.msg + ')');
const cfg = call('adm_appCfg', [tok]);
ok(cfg.schPend && Object.keys(cfg.schPend).every((k) => /^\d{4}-\d\d-\d\d\|(\d{4}-\d\d-\d\d)?$/.test(k)), '16 schPend 키 = 날짜|고친 날 (' + JSON.stringify(cfg.schPend) + ')');
console.log(bad ? '문제 ' + bad : '모두 통과');
process.exit(bad ? 1 : 0);
