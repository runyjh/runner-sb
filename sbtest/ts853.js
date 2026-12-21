// (S853) 사무실 직함자에게 가는 품앗이 알림 3가지(일할 수 있는 기사 · 지원자 없음 · 쿠팡 어드민 수정 필요): 퇴사일이 지난 직함자는 받는 사람에서 뺌 (S627 과 같은 규칙)
//  사용: node sbtest/ts853.js <runner-allinone 폴더>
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
call('adm_createDriver', [tok, { name: '직원간', loginId: 'staffg01', driverType: '고정', phone: '010-4000-3101', schCampId: C1, title: '관리자' }]);
call('adm_createDriver', [tok, { name: '직원남', loginId: 'staffn01', driverType: '고정', phone: '010-4000-3102', schCampId: C1, title: '관리자' }]);
const sid = (n) => J("readAll_(SH.DRIVERS).filter(function(d){return d.name==='" + n + "';})[0].id");
const GONE = sid('직원간'), STAY = sid('직원남');
ev("(function(){ var o = driverById_('" + GONE + "'); writeFields_(SH.DRIVERS, o._row, { leavePlan: '2026-11-10' }); forgetDriver_(o); readAll_(SH.DRIVERS).forEach(function(x){ if (!x.qualNo) { writeFields_(SH.DRIVERS, x._row, { qualNo: '123456789' }); forgetDriver_(x); } }); return 1; })()");
rep(J("[seenGone_(driverById_('" + GONE + "')), seenGone_(driverById_('" + STAY + "')), driverById_('" + GONE + "').status === ST.ACTIVE]").join() === 'true,false,true', '0b', '직원간 = 퇴사예정일 지남(앱은 아직 사용 중) · 직원남 = 재직');
const cnt = (id, kind) => J("readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + id + "' && a.kind === '" + kind + "'; }).length");
// 1 일할 수 있는 기사 (근무 가능일을 올림)
let r = call('api_pmAvailSave', [T.X, [{ date: DAYS[0], kind: '야간' }], '', {}]);
rep(r.ok && cnt(STAY, 'avail') === 1, '1a', '재직 직함자는 「일할 수 있는 기사」 알림을 받음 (' + cnt(STAY, 'avail') + ')');
rep(cnt(GONE, 'avail') === 0, '1b', '퇴사일 지난 직함자는 안 받음 (' + cnt(GONE, 'avail') + ')');
// 2 지원자 없음 (전날 저녁 · 그날 아침 다시 알림)
const j1 = give(DAYS[0], '');
clock('2026-11-22T07:01:00'); ev("(function(){ var o = pmRemind_('today'); if (o && o.length && !readAll_(SH.PALERT).some(function (a) { return a.kind === 'nobody'; })) pmAlertAdd_(o); return 1; })()");
rep(cnt(STAY, 'nobody') >= 1, '2a', '재직 직함자는 「지원자 없음」 알림을 받음 (' + cnt(STAY, 'nobody') + ')');
rep(cnt(GONE, 'nobody') === 0, '2b', '퇴사일 지난 직함자는 안 받음 (' + cnt(GONE, 'nobody') + ')');
// 3 쿠팡 어드민 수정 필요 (휴대폰 알림만 나가는 길 → 받는 사람 고르는 줄을 글자로 확인)
const src = require('fs').readFileSync(path.join(SRC, 'Pumasi.gs'), 'utf8');
const ln = src.split('\n').filter((l) => /const staff = readAll_\(SH\.DRIVERS\)\.filter\(/.test(l));
rep(ln.length === 2 && ln.every((l) => /isStaff_\(x\) && !seenGone_\(x\)/.test(l)), '3', '직함자 전원에게 보내는 두 곳(쿠팡 어드민 수정 필요 · 지원자 없음) 모두 퇴사일 지난 직함자를 뺌 (' + ln.length + '곳)');
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '건' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
