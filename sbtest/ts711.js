// (S711) 관리자 마감보고 기간 보기 (adm_eodRange) + 전월 기준 수량 (노선 전체 하루 평균 · 반품 제외 · 5일 이상)
//  사용: node sbtest/ts711.js <runner-allinone 폴더>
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
// 전월(11월분 = 10/26~11/25) 정산 원본: 404D 매일 200 (반품 10 별도) · 405A 매일 100 · 405B 3일만 (5일 미만 → 기준 없음)
const raw = []; for (let x = Date.parse('2026-10-26T00:00:00Z'); x <= Date.parse('2026-11-25T00:00:00Z'); x += 864e5) { const d = new Date(x).toISOString().slice(0, 10);
  raw.push(['배송', 'adrv01', '404D', d, '군포1캠프', '일반', '러너', 200, 10, 1000, 0, 200000, 0, 200000, 0]); raw.push(['배송', 'bdrv01', '405A', d, '군포1캠프', '일반', '러너', 100, 0, 1000, 0, 100000, 0, 100000, 0]);
  if (d <= '2026-10-28') raw.push(['배송', 'bdrv01', '405B', d, '군포1캠프', '일반', '러너', 50, 0, 1000, 0, 50000, 0, 50000, 0]); }
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
t(im.ok, '0 정산 원본 ' + (im.msg || ''));
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
const cells = []; ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'].forEach((d) => { cells.push({ row: D['김러너'], date: d, value: '404D', old: '' }); cells.push({ row: D['박하늘'], date: d, value: d === '2026-12-09' ? '휴무' : '405AB', old: '' }); });
call('adm_schSave', [tok, cells]);
// 김러너: 12/8 220 · 12/9 180 · 12/10 미제출 · 12/11(오늘, 마감 전) 미제출 · 박하늘: 12/8 300, 12/10 미제출
clock('2026-12-08T08:00:00'); const s1 = call('api_eodSave', [TA, { date: '2026-12-08', qty: 220, items: [] }]); t(s1.ok, '1a 12/8 김러너 220 ' + (s1.msg || '')); t(call('api_eodSave', [TB, { date: '2026-12-08', qty: 300, items: [] }]).ok, '1b 12/8 박하늘 300');
clock('2026-12-09T08:00:00'); t(call('api_eodSave', [TA, { date: '2026-12-09', qty: 180, items: [{ kind: '물량조율', route: '404D' }] }]).ok, '1c 12/9 김러너 180 + 물량조율');
clock('2026-12-11T10:00:00');
const day = call('adm_eodDay', [tok, '2026-12-08']);
const a8 = day.rows.find((r) => r.name === '김러너'), b8 = day.rows.find((r) => r.name === '박하늘');
t(day.ok && day.baseMonth === '2026-11', '2 하루 보기: 전월 기준 달 = 11월 정산서 (' + day.baseMonth + ')');
t(a8.base === 200 && a8.n === 1 && a8.of === 1, '3 404D 기준 = 200 (반품 빼고 · 노선 전체) ' + JSON.stringify([a8.base, a8.n, a8.of]));
t(b8.n === 1 && b8.of === 2 && b8.base === 100, '4 405AB: 405B 는 5일 미만이라 기준 없음 → 2개 중 1개만 (화면은 % 숨김) ' + JSON.stringify([b8.base, b8.n, b8.of]));
const rg = call('adm_eodRange', [tok, { from: '2026-12-08', to: '2026-12-11' }]);
t(rg.ok && rg.days.length === 4 && rg.from === '2026-12-08' && rg.to === '2026-12-11', '5 기간 보기 4일 ' + (rg.msg || ''));
const cl = rg.days.map((d) => d.date + ':' + d.closed).join(',');
t(cl === '2026-12-08:true,2026-12-09:true,2026-12-10:true,2026-12-11:false', '6 날짜별 마감 여부 (오늘 20시 전 = 마감 전) ' + cl);
const d9 = rg.days[1]; t(!d9.rows.find((r) => r.name === '박하늘') && d9.items.length === 1 && d9.items[0].kind === '물량조율', '7 12/9: 휴무자 없음 · 물량조율 줄');
t(rg.days[2].rows.filter((r) => !r.report).length === 2, '8 12/10: 둘 다 미제출');
t(!call('adm_eodRange', [tok, { from: '2026-11-01', to: '2026-12-05' }]).ok, '9 31일 넘으면 막음');
t(!call('adm_eodRange', [tok, { from: '2026-12-10', to: '2026-12-08' }]).ok, '10 시작 > 끝 막음');
t(!call('adm_eodRange', ['bad', { from: '2026-12-08', to: '2026-12-08' }]).ok, '11 관리자만');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
