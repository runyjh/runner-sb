// (S893) 마감보고 물량조율 자동 등록(20:00 뒤 예약 작업)이 스케줄 칸을 바꾸면 「기사스케줄 바뀜」 표시를 남김 — 열려 있는 올인원 기사스케줄이 새로 받음 (예전: 표시가 없어 옛 칸을 보고 있다가 저장하면 겹침 안내)
//  사용: node sbtest/ts893.js <runner-allinone 폴더>

const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = require('path').join(process.argv[2], 'src');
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
const N = 3, names = [];
for (let i = 0; i < N; i++) { const code = (400 + i) + 'AB'; call('adm_routeSave', [tok, { campId: C1, code }]); names.push('기사' + i); call('adm_createDriver', [tok, { name: '기사' + i, loginId: 'drv' + (100 + i), driverType: '고정', phone: '010-4000-' + (2000 + i), schCampId: C1, baseRoute: code }]); }
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TK = {}; names.forEach((n) => { TK[n] = ev("createSession_('" + D[n] + "', true).token"); });
call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
call('adm_schSave', [tok, names.map((n, i) => ({ row: D[n], date: '2026-12-10', value: (400 + i) + 'AB', old: '' }))]);
clock('2026-12-10T10:00:00');
names.forEach((n, i) => call('api_eodSave', [TK[n], { date: '2026-12-10', qty: 200, items: [{ kind: '물량조율', route: (400 + i) + 'A' }] }]));
const areas = () => ev("PropertiesService.getScriptProperties().getProperty('FS_AREAS') || ''");
clock('2026-12-10T20:05:00');
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const mark = () => { try { return JSON.parse(areas() || '{}').sch || 0; } catch (e) { return 0; } };
const m0 = mark();
clock('2026-12-10T20:10:00');
const t1 = JSON.parse(ev('JSON.stringify(eodAdjAutoTick_())'));
rep(t1.ok === 3, '1', '자동 등록 3건 (' + JSON.stringify(t1) + ')');
const cell = ev("schCellsOf_('" + D['기사0'] + "', ['2026-12-10'])['2026-12-10']");
rep(cell !== '400AB', '2', '스케줄 칸이 바뀜 (' + cell + ')');
const m1 = mark();
rep(m1 && m1 !== m0, '3', '기사스케줄 바뀜 표시가 새로 찍힘 (' + m0 + ' → ' + m1 + ')');
clock('2026-12-10T20:20:00');
const t2 = JSON.parse(ev('JSON.stringify(eodAdjAutoTick_())'));
rep(!t2.ok && mark() === m1, '4', '할 것이 없는 다음 차례에는 표시를 다시 찍지 않음');
const bad = R.filter((x) => !x).length;
console.log(bad ? '실패 ' + bad + ' / ' + R.length : 'OK ' + R.length + ' 모두 통과'); process.exit(bad ? 1 : 0);
