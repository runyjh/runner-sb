// (S851) 스케줄 공개 전 달(S841)의 내 근무일 · 휴무 · 동료 휴무가 품앗이 화면(근무 가능일 · 일감 주기 · 그날 쉬는 기사)으로 먼저 보이던 틈
//  사용: node sbtest/ts851.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
let bad = 0; const ok = (c, m) => { if (c) console.log('OK   ' + m); else { bad++; console.log('FAIL ' + m); } };
const clock = (iso) => KDate.__setClock(() => Date.parse(iso + 'T10:00:00+09:00'));
clock('2026-12-10');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const CAMP = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }]));
call('adm_createDriver', [tok, { name: '기사갑', loginId: 'drva01', driverType: '고정', phone: '010-4000-2003', schCampId: CAMP, baseRoute: '212A' }]);
call('adm_createDriver', [tok, { name: '기사을', loginId: 'drvb01', driverType: '고정', phone: '010-4000-2004', schCampId: CAMP, baseRoute: '212B' }]);
call('adm_createDriver', [tok, { name: '직원갑', loginId: 'staffa01', driverType: '고정', phone: '010-4000-2001', schCampId: CAMP, baseRoute: '212B', title: '관리자' }]);
const id = (n) => J("readAll_(SH.DRIVERS).filter(function(d){return d.name==='" + n + "';})[0].id");
const A = id('기사갑'), B = id('기사을'), ST = id('직원갑');
const tk = (i) => ev("createSession_('" + i + "', true).token");
const ta = tk(A), tst = tk(ST);
// 칸: 12월 · 1월 · 2월 · 3월
const days = ['2026-12-20', '2027-01-05', '2027-01-26', '2027-02-03', '2027-03-03'];
const tb = tk(B);
ev("(function(){ readAll_(SH.DRIVERS).forEach(function(o){ writeFields_(SH.DRIVERS, o._row, { qualNo: '123456789' }); forgetDriver_(o); }); return 1; })()");
const sv = call('adm_schSave', [tok, [{ row: A, date: '2026-12-20', value: '212A', old: '' }, { row: A, date: '2026-12-21', value: '휴무', old: '' }, { row: A, date: '2027-01-05', value: '212A', old: '' }, { row: A, date: '2027-01-06', value: '휴무', old: '' }, { row: B, date: '2026-12-21', value: '휴무', old: '' }, { row: B, date: '2027-01-06', value: '휴무', old: '' }, { row: ST, date: '2027-01-05', value: '212B', old: '' }]]);
ok(sv && sv.ok !== false, '0 칸 저장');
const LIM = '2026-12-31', after = (xs) => xs.filter((d) => d > LIM);
// 1 12-10 (다음 달 공개 전): 근무 가능일 화면
let m = call('api_pmAvailMine', [ta]);
ok(m.ok && m.until === LIM, '1a 근무 가능일: 고를 수 있는 끝 날 = 공개된 마지막 날 (' + m.until + ')');
ok(after((m.offDays || []).map((x) => x.date)).length === 0 && (m.offDays || []).some((x) => x.date === '2026-12-21' && x.cell === '휴무'), '1b 쉬는 날 목록에 공개 전 달이 없음 · 이번 달 휴무는 그대로 (' + after((m.offDays || []).map((x) => x.date)).length + '일)');
ok(after(m.busy || []).length === 0 && (m.busy || []).indexOf('2026-12-20') >= 0, '1c 근무일 목록에 공개 전 달이 없음 · 이번 달은 그대로 (' + JSON.stringify(m.busy) + ')');
// 2 그날 쉬는 동료
let o = call('api_pmOffDay', [ta, '2027-01-06']);
ok(o.ok && (o.drivers || []).length === 0, '2a 공개 전 날의 쉬는 동료는 안 보냄 (' + (o.drivers || []).length + '명)');
o = call('api_pmOffDay', [ta, '2026-12-21']);
ok(o.ok && (o.drivers || []).length === 1, '2b 공개된 날의 쉬는 동료는 그대로 (' + (o.drivers || []).length + '명)');
// 3 일감 주기 양식의 내 근무일 표
let f = call('api_pmForm', [ta]);
ok(f.ok && f.work && after(Object.keys(f.work)).length === 0 && !!f.work['2026-12-20'], '3 일감 주기: 내 근무일 표에 공개 전 날이 없음 · 이번 달은 그대로 (' + after(Object.keys(f.work || {})).join(',') + ')');
// 4 저장: 공개 전 날은 받지 않음 · 공개된 날은 저장
let s = call('api_pmAvailSave', [ta, [{ date: '2026-12-21', kind: '야간' }, { date: '2027-01-06', kind: '야간' }], '', {}]);
const mine = () => J("readAll_(SH.PAVAIL).filter(function(a){return a.driverId==='" + A + "';}).map(function(a){return pmDate_(a.date);}).sort()");
ok(s.ok && s.count === 1 && JSON.stringify(mine()) === '["2026-12-21"]', '4 저장: 공개된 날만 올라감 (' + JSON.stringify(mine()) + ')');
// 5 직함자는 제한 없음 (설정 기본) — 예전 그대로
m = call('api_pmAvailMine', [tst]);
ok(m.ok && m.until === '2027-01-31' && (m.busy || []).indexOf('2027-01-05') >= 0, '5 직함자는 다음 달까지 그대로 (' + m.until + ')');
// 6 공개일(16일)부터는 다음 달까지 — 예전 그대로 · 먼저 올려 둔 날도 그대로
clock('2026-12-16');
m = call('api_pmAvailMine', [ta]);
ok(m.until === '2027-01-31' && (m.offDays || []).some((x) => x.date === '2027-01-06') && (m.busy || []).indexOf('2027-01-05') >= 0, '6a 공개일부터 다음 달 쉬는 날 · 근무일이 보임');
o = call('api_pmOffDay', [ta, '2027-01-06']);
ok((o.drivers || []).length === 1, '6b 공개일부터 그날 쉬는 동료가 보임');
s = call('api_pmAvailSave', [ta, [{ date: '2026-12-21', kind: '야간' }, { date: '2027-01-06', kind: '야간' }], '', {}]);
ok(s.ok && JSON.stringify(mine()) === '["2026-12-21","2027-01-06"]', '6c 다음 달 날짜 저장됨');
// 7 다음 달 1일(2월 공개 전): 1월에 올려 둔 것은 그대로 · 설정을 끄면 제한 없음
clock('2027-01-02');
m = call('api_pmAvailMine', [ta]);
ok(m.until === '2027-01-31' && (m.list || []).some((x) => x.date === '2027-01-06'), '7a 1월 초: 끝 날 1월 말 · 올려 둔 날 그대로');
call('adm_appCfgSet', [tok, { schOpen: { on: false, day: 16, before: 0, after: 1, staff: false, msg: '' } }]);
m = call('api_pmAvailMine', [ta]);
ok(m.until === '2027-02-28', '7b 공개 기간을 끄면 예전처럼 다음 달 말일까지 (' + m.until + ')');
console.log(bad ? '문제 ' + bad + '건' : '모두 정상'); process.exit(bad ? 1 : 0);
