// (S833) 여러 코드 한꺼번에 확정 · 취소: 중간 코드에서 막히면 앞 코드만 처리되던 것 — 미리 검사해 하나라도 안 되면 아무것도 안 함
//  사용: node sbtest/ts833.js <runner-allinone 폴더>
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
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-11-20T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2,F3' }]);
const C1 = call('adm_routeAll', [tok]).camps.find((x) => /군포/.test(x.name)).id;
['527A', '527B', '530A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const NM = { P: '기사P', X: '기사X', Y: '기사Y', Z: '기사Z', W: '기사W' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: i === 0 || i === 4 ? '고정' : '백업', phone: '010-4000-30' + (10 + i), schCampId: C1, baseRoute: i === 0 ? '527AB' : i === 4 ? '530A' : '' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const DAYS = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30'];
const cells = [];
DAYS.forEach((dt) => { cells.push({ row: D.P, date: dt, value: '527AB', old: '' }); ['X', 'Y', 'Z'].forEach((k) => cells.push({ row: D[k], date: dt, value: '휴무', old: '' })); cells.push({ row: D.W, date: dt, value: '530A', old: '' }); });
rep(call('adm_schSave', [tok, cells]).ok !== false, '0', '스케줄 준비');
const job = (id) => J("(function(){ var j = readAll_(SH.PJOB).filter(function (x) { return x.id === '" + id + "'; })[0]; return j ? { id: j.id, status: j.status, acceptedId: j.acceptedId, pick: j.pick, date: j.date } : null; })()");
const apps = (id) => J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + id + "'; }).map(function (a) { return { d: a.driverId, s: a.status }; })");
const alerts = (k, kind) => J("readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + D[k] + "' && a.kind === '" + kind + "'; }).length");
const give = (dt, pick) => { const r = call('api_pmGive', [T.P, { date: dt, codes: ['527A', '527B'], price: 1100, pick }]); if (!r.ok) console.log('  give', dt, JSON.stringify(r)); return r.ids && r.ids[0]; };
const appId = (id, k) => J("(readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + id + "' && a.driverId === '" + D[k] + "'; })[0] || {}).id || ''");
const st = (id, k) => (apps(id).find((a) => a.d === D[k]) || {}).s || '';
// 다른 캠프 · 노선 (X 가 나중에 그 캠프로 출근하게 됨)
call('adm_campSave', [tok, { name: '인천7캠프', rot: 'D1,D2,F3' }]);
const C2 = call('adm_routeAll', [tok]).camps.find((x) => /인천/.test(x.name)).id;
call('adm_routeSave', [tok, { campId: C2, code: '600A' }]);
// 1 여러 코드 한꺼번에 확정: 둘째 기사가 그 사이 다른 캠프 출근으로 바뀜 → 아무도 확정되지 않아야 함
const jA = give(DAYS[0], ''), jB = give(DAYS[1], '');
rep(!!jA && !!jB && jA !== jB, '1a', '일감 둘을 맡김 (11-23 · 11-24)');
let r = call('api_pmApply', [T.Y, jA, '']); const r2 = call('api_pmApply', [T.X, jB, '']);
rep(r.ok && r2.ok, '1b', 'Y 는 첫 일감 · X 는 둘째 일감에 지원');
ev("(function () { var o = driverById_('" + D.X + "'); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C2 + "' }); forgetDriver_(o); return 1; })()"); /* X 가 다른 캠프 소속으로 옮겨져 그날 그 캠프로 출근 */
rep(call('adm_schSave', [tok, [{ row: D.X, date: DAYS[1], value: '600A', old: '휴무' }]]).ok !== false, '1c', 'X 의 그날 칸이 다른 캠프 출근으로 바뀜');
r = call('api_pmPick', [T.P, [appId(jA, 'Y'), appId(jB, 'X')]]);
rep(r.ok === false && /출근하는 날/.test(r.msg || ''), '1d', '한꺼번에 확정은 막힘 (' + (r.msg || '').slice(0, 40) + ')');
rep(job(jA).status === '모집 중' && !job(jA).acceptedId && st(jA, 'Y') === '지원', '1e', '앞 일감도 확정되지 않음 — 하나라도 안 되면 아무것도 안 함 (' + job(jA).status + ')');
rep(alerts('Y', 'accept') === 0, '1f', '앞 코드 기사에게 확정 알림이 가지 않음');
r = call('api_pmPick', [T.P, [appId(jA, 'Y')]]);
rep(r.ok && job(jA).acceptedId === D.Y, '1g', '되는 코드만 다시 고르면 확정됨');
// 2 여러 코드 한꺼번에 취소: 둘째 코드에 내 지원이 없음 → 첫 코드도 그대로
const kA = give(DAYS[2], ''), kB = give(DAYS[3], '');
call('api_pmApply', [T.Z, kA, '']);
r = call('api_pmCancelMany', [T.Z, [kA, kB]]);
rep(r.ok === false && /지원 기록이 없습니다/.test(r.msg || ''), '2a', '지원 기록이 없는 코드가 섞이면 막힘 (' + (r.msg || '').slice(0, 30) + ')');
rep(st(kA, 'Z') === '지원', '2b', '첫 코드 지원도 그대로 (' + st(kA, 'Z') + ')');
rep(alerts('P', 'cancel') === 0, '2c', '맡긴 기사에게 취소 알림이 가지 않음');
r = call('api_pmCancelMany', [T.Z, [kA]]);
rep(r.ok && st(kA, 'Z') !== '지원', '2d', '되는 코드만 고르면 취소됨');
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '건' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
