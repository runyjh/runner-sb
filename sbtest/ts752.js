// (S752) 업무 마감 보고 미제출 알림: 올인원 설정 › 기사앱에서 켜기 · 시각 → 하루 한 번 미제출 기사에게
//  사용: node sbtest/ts752.js <runner-allinone 폴더>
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
call('adm_createDriver', [tok, { name: '최바다', loginId: 'cdrv01', driverType: '고정', phone: '010-4000-2012', schCampId: C1, baseRoute: '406C' }]);
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TA = ev("createSession_('" + D['김러너'] + "', true).token");
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const alerts = () => JSON.parse(ev("JSON.stringify(readAll_(SH.PALERT).filter(function (a) { return a.kind === 'eod'; }).map(function (a) { return a.driverId + '|' + a.jobId; }))"));
const tick = () => JSON.parse(ev('JSON.stringify(eodRemindTick_())'));
// 12/11: 김러너 · 박하늘 근무, 최바다 휴무
call('adm_schSave', [tok, [{ row: D['김러너'], date: '2026-12-11', value: '404D', old: '' }, { row: D['박하늘'], date: '2026-12-11', value: '405AB', old: '' }, { row: D['최바다'], date: '2026-12-11', value: '휴무', old: '' }]]);
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
let c0 = call('adm_appCfg', [tok]);
t(c0.ok && c0.eodRemind && c0.eodRemind.on === false && c0.eodRemind.hm === '07:30', '1 기본: 꺼짐 · 07:30 ' + JSON.stringify(c0.eodRemind));
clock('2026-12-11T09:05:00');
t(tick().due === 0 && !alerts().length, '2 꺼져 있으면 안 보냄');
t(!call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '19:30' } }]).ok && !call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '19:29' } }]).ok, '3 19:25 넘는 시각 · 5분 단위 아닌 시각 막음');
t(!call('adm_appCfgSet', [tok, { eodRemind: { on: 'false', hm: '09:30' } }]).ok && !call('adm_appCfgSet', [tok, { eodRemind: null }]).ok && !call('adm_appCfgSet', [tok, { eodRemind: false }]).ok, '3c 켜기 값이 글자 · null · false 면 막음');
const bad1 = call('adm_appCfgSet', [tok, { menu: { eod: false }, eodRemind: { on: true, hm: '19:40' } }]);
t(!bad1.ok && call('adm_appCfg', [tok]).menu.eod, '3d 시각이 틀리면 같이 보낸 메뉴 설정도 저장 안 함');
ev("appSetPut_('eodRemind', JSON.stringify({ on: true, hm: '25:00' }), 'x'); 1");
t(JSON.stringify(call('adm_appCfg', [tok]).eodRemind) === '{"on":false,"hm":"07:30"}', '3e 저장값이 이상하면 꺼진 것으로 봄');
t(!call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '9:00' } }]).ok, '3b 형식이 틀리면 막음');
const s1 = call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '09:30' } }]);
t(s1.ok && s1.eodRemind.on && s1.eodRemind.hm === '09:30', '4 켜기 · 09:30 저장 ' + JSON.stringify(s1.eodRemind || s1.msg));
t(tick().due === 0 && !alerts().length, '5 시각 전(09:05)에는 안 보냄');
t(call('api_eodSave', [TA, { date: '2026-12-11', qty: 200, items: [] }]).ok, '6 김러너 보고함');
clock('2026-12-11T09:32:00');
const r1 = tick(), a1 = alerts();
t(r1.due === 1 && r1.sent === 1 && a1.length === 1 && a1[0] === D['박하늘'] + '|EOD-2026-12-11', '7 시각 지나면 미제출 박하늘만 (보고한 김러너 · 휴무 최바다 빠짐) ' + JSON.stringify(r1) + JSON.stringify(a1));
clock('2026-12-11T09:37:00');
t(tick().due === 0 && alerts().length === 1, '8 하루 한 번만');
t(ev("PropertiesService.getScriptProperties().getProperty('EOD_REMIND_DAY')") === '2026-12-11', '8b 보낸 뒤 「보냄」 기록');
const c1 = call('adm_appCfg', [tok]);
t(c1.eodRemindDay === '2026-12-11' && c1.today === '2026-12-11', '9 설정 화면에 「오늘 보냄」 정보');
// 다음 날: 60분 넘게 지나서 켜도 그날은 안 보냄
call('adm_schSave', [tok, [{ row: D['박하늘'], date: '2026-12-12', value: '405AB', old: '' }]]);
clock('2026-12-12T10:31:00');
t(tick().due === 0 && alerts().length === 1, '10 고른 시각 60분이 지나면 그날은 건너뜀');
clock('2026-12-12T09:30:00');
t(tick().sent === 1 && alerts().length === 2, '11 다음 날 다시 보냄');
// 대상 0명이면 「보냄」을 적지 않음 → 나중에 근무가 생기면 그 창 안에서 보냄
clock('2026-12-14T09:31:00');
t(tick().sent === 0 && call('adm_appCfg', [tok]).eodRemindDay !== '2026-12-14', '11b 대상 0명이면 「오늘 보냄」 안 적음');
call('adm_schSave', [tok, [{ row: D['박하늘'], date: '2026-12-14', value: '405AB', old: '' }]]);
clock('2026-12-14T09:36:00');
t(tick().sent === 1 && alerts().length === 3, '11c 근무가 생기면 다음 5분에 보냄');
// 19:25 설정 → 20:00 이후는 안 보냄
call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '19:25' } }]);
call('adm_schSave', [tok, [{ row: D['박하늘'], date: '2026-12-15', value: '405AB', old: '' }]]);
clock('2026-12-15T20:01:00');
t(tick().due === 0 && alerts().length === 3, '11d 마감(20:00) 뒤에는 안 보냄');
call('adm_appCfgSet', [tok, { eodRemind: { on: true, hm: '09:30' } }]);
// 받을 기사가 모두 보고했으면 「보냄」 적고 끝
call('adm_schSave', [tok, [{ row: D['김러너'], date: '2026-12-16', value: '404D', old: '' }]]);
clock('2026-12-16T09:00:00'); call('api_eodSave', [TA, { date: '2026-12-16', qty: 100, items: [] }]);
clock('2026-12-16T09:31:00');
t(tick().sent === 0 && call('adm_appCfg', [tok]).eodRemindDay === '2026-12-16', '11e 모두 보고했으면 오늘은 끝으로 기록');
// 메뉴가 꺼져 있으면 안 보냄
call('adm_schSave', [tok, [{ row: D['박하늘'], date: '2026-12-13', value: '405AB', old: '' }]]);
call('adm_appCfgSet', [tok, { menu: { eod: false } }]);
clock('2026-12-13T09:31:00');
t(tick().due === 0 && alerts().length === 3, '12 업무 마감 메뉴가 꺼져 있으면 안 보냄');
// 시범 기사(예외)만: 예외 기사만 받음
call('adm_appCfgSet', [tok, { ex: [D['김러너']] }]);
call('adm_schSave', [tok, [{ row: D['김러너'], date: '2026-12-13', value: '404D', old: '' }]]);
const r3 = tick(), a3 = alerts();
t(r3.sent === 1 && a3.length === 4 && a3[3] === D['김러너'] + '|EOD-2026-12-13', '13 시범 중이면 시범 기사만 ' + JSON.stringify(r3) + JSON.stringify(a3));
// 끄기
t(call('adm_appCfgSet', [tok, { eodRemind: { on: false, hm: '09:30' } }]).eodRemind.on === false, '14 끄기 저장');
// 알림이 메뉴 eod 로 잡힘
t(ev("alertMenuOf_({ kind: 'eod' })") === 'eod', '15 알림 종류 eod → 업무 마감 메뉴');
console.log(bad ? '문제 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
