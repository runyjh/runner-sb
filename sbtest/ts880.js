// (S880) 쉬는 날 올린 기사를 골라 바로 확정 (api_pmGive directToId) · 미수행 문구 「차감됩니다」
//  사용: node sbtest/ts880.js <runner-allinone 폴더>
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
const availSet = (k, ds) => call('api_pmAvailSave', [T[k], ds.map((d) => ({ date: d, kind: '야간' })), '', {}]);
const alertRows = (k, kind) => J("readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + D[k] + "' && a.kind === '" + kind + "'; }).map(function (a) { return a.text; })");
const jobsOf = (k, dt) => J("readAll_(SH.PJOB).filter(function (j) { return j.posterId === '" + D[k] + "' && j.date === '" + dt + "'; }).map(function (j) { return { id: j.id, status: j.status, acceptedId: j.acceptedId, pick: j.pick }; })");
const dgive = (k, dt, codes, to) => call('api_pmGive', [T[k], { date: dt, codes, price: 1100, directToId: to }]);
const [d1, d2, d3, d4, d5] = DAYS.slice(1);

// 1 쉬는 날 올리기 → 목록
let r = availSet('X', [d1, d2, d3]);
rep(r.ok && r.count === 3, '1', 'X 쉬는 날 3일 올림 ' + JSON.stringify(r).slice(0, 120));
let al = call('api_pmAvailList', [T.P]);
rep(al.ok && al.drivers.some((x) => x.id === D.X && x.dates.some((v) => v.date === d1)), '2', '맡기는 기사 목록에 X 가 보임');

// 2 바로 확정
const nj0 = alerts('Y', 'newjob');
r = dgive('P', d1, ['527A', '527B'], D.X);
const j1 = r.ids && r.ids[0];
rep(r.ok && r.direct === NM.X && !!j1, '3', '고른 기사로 바로 확정 ' + JSON.stringify(r).slice(0, 160));
let jb = j1 ? job(j1) : null;
rep(jb && jb.status === '배차 확정' && jb.acceptedId === D.X && !jb.pick, '4', '일감 = 배차 확정 · 받은 기사 X · 확정 방법 비움 ' + JSON.stringify(jb));
rep(j1 && JSON.stringify(apps(j1)) === JSON.stringify([{ d: D.X, s: J('PAST.OK') }]), '5', '지원 한 줄 = 확정 ' + JSON.stringify(j1 && apps(j1)));
const ax = alertRows('X', 'accept');
rep(ax.length === 1 && /기사P 기사님이/.test(ax[0]) && /바로 배차 확정/.test(ax[0]) && /품앗이 단가 일부 차감됩니다\./.test(ax[0]), '6', '받은 기사 알림: 누가 · 바로 확정 · 미수행 차감 문구 (' + ax[0] + ')');
const ap = alertRows('P', 'picked');
rep(ap.length === 1 && /일부 차감됩니다\./.test(ap[0]), '7', '맡긴 기사 확정 알림 (' + ap[0] + ')');
rep(alerts('Y', 'newjob') === nj0, '8', '다른 기사에게 새 일감 알림 안 감');
rep(J("JSON.stringify(readAll_(SH.PALERT).filter(function (a) { return /변경됩니다/.test(a.text); }).length)") === '0', '9', '옛 문구 「변경됩니다」 없음');
al = call('api_pmAvailList', [T.W]);
rep(!al.drivers.some((x) => x.id === D.X && x.dates.some((v) => v.date === d1)) && al.drivers.some((x) => x.id === D.X && x.dates.some((v) => v.date === d2)), '10', '확정된 날은 목록에서 빠지고 남은 날은 그대로');

// 3 막는 경우
r = dgive('W', d1, ['530A'], D.X);
rep(r.ok === false && /쉬는 날을 내렸거나 이미 다른 일/.test(r.msg || '') && !jobsOf('W', d1).length, '11', '이미 그날 확정된 기사 → 막고 일감도 안 만듦 (' + r.msg + ')');
r = dgive('P', d2, ['527A', '527B'], D.Y);
rep(r.ok === false && !jobsOf('P', d2).length, '12', '쉬는 날을 안 올린 휴무 기사 → 막음 (' + r.msg + ')');
r = dgive('P', d2, ['527A', '527B'], D.P);
rep(r.ok === false && /나에게는/.test(r.msg || '') && !jobsOf('P', d2).length, '13', '나 자신 → 막음');
r = dgive('P', d2, ['527A', '527B'], 'NOPE');
rep(r.ok === false && !jobsOf('P', d2).length, '14', '없는 기사 → 막음 (' + r.msg + ')');
call('adm_schSave', [tok, [{ row: D.X, date: d3, value: '530A', old: '휴무' }]]);
r = dgive('P', d3, ['527A', '527B'], D.X);
rep(r.ok === false && !jobsOf('P', d3).length, '15', '올린 뒤 그날 스케줄에 근무가 생긴 기사 → 막음 (' + r.msg + ')');
r = availSet('X', [d1]); // d2 를 내림 (d1 은 확정된 날)
r = dgive('P', d2, ['527A', '527B'], D.X);
rep(r.ok === false && !jobsOf('P', d2).length, '16', '쉬는 날을 내린 뒤 → 막음 (' + r.msg + ')');

// 4 확정이 마지막에 실패하면 방금 만든 일감을 거둠
availSet('Z', [d4]);
const rr = JSON.parse(fresh().__sbEval("(function(){ var o = pmDecide_; pmDecide_ = function () { var e = new Error('x'); e.userMsg = '시험: 확정 안 됨.'; throw e; }; try { return JSON.stringify(api_pmGive('" + T.P + "', { date: '" + d4 + "', codes: ['527A', '527B'], price: 1100, directToId: '" + D.Z + "' })); } finally { pmDecide_ = o; } })()"));
const js4 = jobsOf('P', d4);
rep(rr.ok === false && /일감은 올리지 않았습니다/.test(rr.msg || '') && js4.length === 1 && js4[0].status === J('PST.CANCEL'), '17', '확정 실패 → 일감 취소로 거둠 (' + JSON.stringify(rr).slice(0, 120) + ' ' + JSON.stringify(js4) + ')');
r = dgive('P', d4, ['527A', '527B'], D.Z);
rep(r.ok && r.direct === NM.Z, '18', '거둔 뒤 같은 날 다시 바로 확정 가능 ' + JSON.stringify(r).slice(0, 120));

// 5 확정 풀기 · 고르지 않으면 예전 그대로
const a1 = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + j1 + "'; })[0].id");
r = call('api_pmDecide', [T.P, j1, a1, 'back']);
jb = job(j1);
rep(r.ok && jb.status === J('PST.OPEN') && !jb.acceptedId && alerts('X', 'unaccept') === 1, '19', '맡긴 기사가 확정 풀기 → 모집 중 · 받은 기사에게 취소 알림 ' + JSON.stringify(jb));
const nj1 = alerts('Y', 'newjob');
r = call('api_pmGive', [T.P, { date: d5, codes: ['527A', '527B'], price: 1100 }]);
jb = r.ids ? job(r.ids[0]) : null;
rep(r.ok && !r.direct && jb.status === J('PST.OPEN') && alerts('Y', 'newjob') === nj1 + 1, '20', '고르지 않으면 예전처럼 모집 중 + 새 일감 알림');

const bad = R.filter((x) => !x).length;
console.log(bad ? '실패 ' + bad + ' / ' + R.length : 'OK ' + R.length + ' 모두 통과'); process.exit(bad ? 1 : 0);
