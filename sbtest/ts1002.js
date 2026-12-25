// (S1002) 품앗이 나누기를 사무실이 고쳐 조각이 새 번호로 다시 만들어진 뒤: 예전 조각 번호(예전 알림)로 열어도 지금 맡은 조각이 열림
//  사용: node sbtest/ts1002.js <runner-allinone 폴더>  (차림은 ts703 과 같음)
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
const call0 = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
// (S703-3) 저장에는 ver 가 꼭 필요 → 시험에서 안 넘기면 지금 창의 ver 를 넣음
const call = (fn, args) => call0(fn, fn === 'adm_pmSplitSave' && args.length === 3 ? args.concat([call0('adm_pmSplitGet', [args[0], args[1]]).ver]) : args);
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-11-20T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2,F3' }]);
call('adm_campSave', [tok, { name: '안양1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps.find((x) => /군포/.test(x.name)).id;
['527A', '527B', '530A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const NM = { P: '기사P', X: '기사X', Y: '기사Y', Z: '기사Z', Q: '기사Q' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: i === 0 || i === 4 ? '고정' : '백업', phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: i === 0 ? '527AB' : i === 4 ? '530A' : '' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const DT = '2026-11-23';
call('adm_schSave', [tok, ['P', 'X', 'Y', 'Z'].map((k) => ({ row: D[k], date: DT, value: k === 'P' ? '527AB' : '휴무', old: '' })).concat([{ row: D.Q, date: DT, value: '안양1 530A', old: '' }])]);
const cell = (k) => J("schCellsOf_('" + D[k] + "', ['" + DT + "'])['" + DT + "'] || ''");
const pmCell = (k) => J("schCellsOf_(SCH_PM_PREFIX + '" + D[k] + "', ['" + DT + "'])['" + DT + "'] || ''");
const jobs = () => J("readAll_(SH.PJOB).map(function (j) { return { id: j.id, status: j.status, route: j.route, rot: j.rot, parentId: j.parentId, split: j.split, acceptedId: j.acceptedId, useId: j.useId, urg: j.urg }; })");
const kids = (pid) => jobs().filter((j) => j.parentId === pid && j.status === '배차 확정');

// 1 맡긴 일감 (사무실 모집) · X 지원
const c = call('adm_pmCreate', [tok, { posterId: D.P, date: DT, kind: '야간', campId: C1, route: '527AB', price: 1100, mode: 'open', okLow: true, urg: 400 }]);
rep(c.ok, '1', '527AB 모집 등록 ' + (c.msg || ''));
const PID = c.id;
const ap = call('api_pmApply', [T.X, PID, '']);
rep(ap.ok, '1b', 'X 지원 ' + (ap.msg || ''));
// 사무실 모집은 선착순 자동 확정이 될 수 있음 → 확정됐으면 풀어 둠 (나누기 시험)
let pj = jobs().find((j) => j.id === PID);
if (pj.status === '배차 확정') { const appX = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + PID + "'; })[0].id"); call('adm_pmAction', [tok, PID, 'back', appX]); pj = jobs().find((j) => j.id === PID); }
rep(pj.status === '모집 중', '1c', '나누기 전 모집 중: ' + pj.status);
const pl = (a) => a.map(([code, rot, k, give]) => ({ code, rot, driverId: D[k], useId: give ? '주는 기사 아이디' : '받는 기사 아이디' }));
const alertsOf = (k) => J("readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + D[k] + "'; }).map(function (a) { return { jobId: a.jobId, kind: a.kind, text: String(a.text).slice(0, 60) }; })");
let r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']])]);
console.log('split1', JSON.stringify(r));
const k1 = kids(PID).find((j) => j.acceptedId === D.X);
console.log('X piece #1', JSON.stringify(k1));
console.log('X alerts after split1', JSON.stringify(alertsOf('X')));
console.log('api_pmJob(X, piece#1) ->', JSON.stringify(call('api_pmJob', [T.X, k1.id])).slice(0, 120));
// office edits the split: X keeps working the same day, only F3 of 527A moves to Y
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'Y'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']])]);
console.log('split2', JSON.stringify(r));
const k2 = kids(PID).find((j) => j.acceptedId === D.X);
console.log('X piece #2', JSON.stringify(k2), 'id changed:', k1.id !== k2.id);
console.log('old piece now', JSON.stringify(jobs().find((j) => j.id === k1.id)));
const o1 = call('api_pmJob', [T.X, k1.id]);
rep(k1.id !== k2.id, '2', '나누기를 고치면 X 의 조각 번호가 바뀜');
rep(o1.ok === true && o1.job.id === k2.id && o1.job.accepted === true, '3', '예전 조각 번호로 열면 지금 맡은 조각: ' + (o1.msg || o1.job.id));
rep(call('api_pmJob', [T.X, k2.id]).ok === true, '4', '새 조각 번호는 그대로 열림');
const oz = call('api_pmJob', [T.Z, k1.id]);
rep(oz.ok === false, '5', '그 일감과 상관없는 기사는 예전 조각을 못 엶: ' + (oz.msg || ''));
// X 를 아예 뺀 뒤에는 예전 번호 · 방금 번호 모두 「찾을 수 없습니다」
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'Y'], ['527A', 'D2', 'Y'], ['527A', 'F3', 'Y'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']])]);
const o3 = call('api_pmJob', [T.X, k1.id]), o4 = call('api_pmJob', [T.X, k2.id]);
rep(r.ok && o3.ok === false && o4.ok === false, '6', 'X 를 뺀 뒤에는 안 열림: ' + (o3.msg || '') );
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
