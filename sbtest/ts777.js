// (S777) 기사 일감 확정 방법: 맡긴 기사가 「내가 골라서」 · 「선착순」 · 「둘 다」(배차일 전날 18:00 까지 고르고, 못 고르면 먼저 지원한 기사로)
//  사용: node sbtest/ts777.js <runner-allinone 폴더>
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

// 1 설정 · 폼
let f = call('api_pmForm', [T.P]);
rep(f.ok && f.pickOn === true && f.pickCut === '18:00', '1', '기본: 확정 방법 고르기 켬 · 마감 18:00 (' + f.pickOn + ' ' + f.pickCut + ')');

// 2 선착순: 지원하면 바로 확정 · 맡긴 기사에게 autoOk
const j1 = give(DAYS[0], '선착순');
rep(job(j1) && job(j1).pick === '선착순', '2a', '일감에 「선착순」 저장');
let lst = call('api_pmList', [T.X, {}]);
let c1 = (lst.jobs || lst.list || []).find((x) => x.id === j1) || {};
rep(c1.pick === '선착순' && c1.fast === true && !c1.pickAt, '2b', '지원자 목록 카드: pick 선착순 · fast (' + JSON.stringify({ p: c1.pick, f: c1.fast }) + ')');
let r = call('api_pmApply', [T.X, j1, '']);
rep(r.ok && r.confirmed === true && job(j1).status === '배차 확정' && job(j1).acceptedId === D.X, '2c', '선착순 일감에 지원 → 바로 배차 확정');
rep(alerts('P', 'autoOk') === 1, '2d', '맡긴 기사에게 「지원해 바로 배차 확정」 알림');
r = call('api_pmApply', [T.Y, j1, '']);
rep(r.ok === false, '2e', '확정된 뒤 다른 기사는 지원 못 함');

// 3 내가 골라서(기본): 지원만
const j2 = give(DAYS[1], '');
r = call('api_pmApply', [T.Y, j2, '']);
rep(r.ok && !r.confirmed && job(j2).status === '모집 중' && job(j2).pick === '', '3', '「내가 골라서」는 지원만 (확정 안 됨)');

// 4 둘 다: 마감 전 지원만 → 2시간 전 알림 한 번 → 18:00 먼저 지원한 기사로
clock('2026-11-20T11:00:00');
const j3 = give(DAYS[2], '둘 다'); // 11-25 → 마감 11-24 18:00
lst = call('api_pmList', [T.Z, {}]); c1 = (lst.jobs || lst.list || []).find((x) => x.id === j3) || {};
rep(c1.pick === '둘 다' && c1.fast === false && c1.pickAt === '11/24 18:00', '4a', '카드: 둘 다 · 아직 fast 아님 · pickAt 11/24 18:00 (' + c1.pickAt + ')');
clock('2026-11-21T09:00:00'); r = call('api_pmApply', [T.Z, j3, '']); rep(r.ok && !r.confirmed, '4b', '마감 전 지원(Z)은 지원만');
clock('2026-11-21T10:00:00'); r = call('api_pmApply', [T.Y, j3, '']); rep(r.ok && !r.confirmed, '4c', '마감 전 지원(Y)도 지원만');
clock('2026-11-24T15:00:00'); ev('pmPickTick_(); 1'); rep(alerts('P', 'pickSoon') === 0, '4d', '3시간 전에는 알림 없음');
clock('2026-11-24T16:05:00'); ev('pmPickTick_(); 1'); ev('pmPickTick_(); 1');
rep(alerts('P', 'pickSoon') === 1 && job(j3).status === '모집 중', '4e', '2시간 안 → 「곧 자동 확정」 알림 한 번만 (' + alerts('P', 'pickSoon') + ')');
clock('2026-11-24T18:00:00'); const tk = J('pmPickTick_()');
rep(tk.done === 1 && job(j3).status === '배차 확정' && job(j3).acceptedId === D.Z, '4f', '18:00 → 먼저 지원한 Z 로 자동 확정 (' + JSON.stringify(tk) + ')');
rep(alerts('P', 'pickAuto') === 1, '4g', '맡긴 기사에게 「마감까지 안 골라 자동 확정」 알림');
rep(apps(j3).find((a) => a.d === D.Y).s === '미선정', '4h', '다른 지원자는 미선정');

// 5 둘 다 · 마감 지난 뒤 새 지원: 먼저 기다리던 기사가 먼저
clock('2026-11-20T12:00:00');
const j4 = give(DAYS[3], '둘 다'); // 11-26 → 마감 11-25 18:00
clock('2026-11-22T09:00:00'); call('api_pmApply', [T.Y, j4, '']);
clock('2026-11-25T18:01:00'); // 5분 작업 전
r = call('api_pmApply', [T.X, j4, '']);
rep(!r.ok && r.code === 'TAKEN' && job(j4).acceptedId === D.Y && !apps(j4).some((a) => a.d === D.X), '5', '마감 뒤 새 지원(X)이 와도 먼저 기다리던 Y 로 확정 · X 는 지원 안 생기고 「이미 확정」 안내 (S777-2) (' + JSON.stringify(r) + ' ' + job(j4).acceptedId + ')');

// 6 맡긴 기사가 마감 전에 직접 고르면 자동 확정 없음
clock('2026-11-20T13:00:00');
const j5 = give(DAYS[4], '둘 다'); // 11-27 → 마감 11-26 18:00
call('api_pmApply', [T.Z, j5, '']); call('api_pmApply', [T.Y, j5, '']);
const aY = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + j5 + "' && a.driverId === '" + D.Y + "'; })[0].id");
r = call('api_pmDecide', [T.P, j5, aY, 'accept']);
clock('2026-11-26T18:10:00'); ev('pmPickTick_(); 1');
rep(r.ok && job(j5).acceptedId === D.Y, '6', '마감 전에 직접 고른 Y 그대로 (자동 확정이 덮어쓰지 않음)');

// 7 같은 캠프 출근 기사(W)의 추가 물량 지원은 선착순이어도 자동 확정 안 함
clock('2026-11-20T14:00:00');
const j6 = give(DAYS[5], '선착순');
lst = call('api_pmList', [T.W, {}]); c1 = (lst.jobs || lst.list || []).find((x) => x.id === j6) || {};
r = call('api_pmApply', [T.W, j6, '']);
rep(r.ok && !r.confirmed && job(j6).status === '모집 중', '7a', '같은 캠프 출근일 추가 물량 지원 → 맡긴 기사가 고름 (workAdd ' + JSON.stringify(c1.workAdd) + ')');
r = call('api_pmApply', [T.X, j6, '']);
rep(r.ok && r.confirmed === true && job(j6).acceptedId === D.X, '7b', '그 뒤 휴무 기사 X 지원 → 바로 확정 (추가 물량 지원은 건너뜀)');

// 8 고치기: 「내가 골라서」 → 선착순으로 바꾸면 기다리던 지원 중 먼저 지원한 기사로 확정
const raw = J("readAll_(SH.PJOB).filter(function (x) { return x.id === '" + j2 + "'; })[0]");
clock('2026-11-20T15:00:00'); call('api_pmApply', [T.Z, j2, '']);
r = call('api_pmSave', [T.P, { id: j2, kind: raw.kind, date: raw.date, time: raw.time, campId: raw.campId, route: raw.route, price: raw.price, desc: raw.desc, secret: '', pick: '선착순' }]);
rep(r.ok && job(j2).pick === '선착순' && job(j2).acceptedId === D.Y, '8', '고쳐서 선착순 → 먼저 지원한 Y 로 확정 (' + JSON.stringify(r) + ' ' + job(j2).status + ')');

// 9 여러 코드 한 번에 지원 (api_pmApplyMany)
clock('2026-11-20T16:00:00');
const j7 = give(DAYS[6], '선착순');
r = call('api_pmApplyMany', [T.Z, [j7], '']);
rep(r.ok && r.confirmed === true && job(j7).acceptedId === D.Z, '9', '묶음 지원도 선착순이면 바로 확정');

// 9b~9e (S777-2 검토 반영)
const DX = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], cx = [];
DX.forEach((dt) => { cx.push({ row: D.P, date: dt, value: '527AB', old: '' }); ['X', 'Y', 'Z'].forEach((k) => cx.push({ row: D[k], date: dt, value: '휴무', old: '' })); });
call('adm_schSave', [tok, cx]);
const appOf = (jid, k) => J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + jid + "' && a.driverId === '" + D[k] + "'; })[0]");
// 9b 맡긴 기사가 협의 중으로 손댄 일감은 마감이 지나도 자동 확정 안 함
clock('2026-11-21T09:00:00');
const k8 = give(DX[3], '둘 다'); // 12-04 → 마감 12-03 18:00
call('api_pmApply', [T.Y, k8, '']); call('api_pmApply', [T.Z, k8, '']);
{ const a = appOf(k8, 'Y'), jr = J("readAll_(SH.PJOB).filter(function (x) { return x.id === '" + k8 + "'; })[0]._row");
  ev("writeFields_(SH.PAPP, " + a._row + ", { status: PAST.TALK, updatedAt: nowText_() }); writeFields_(SH.PJOB, " + jr + ", { status: PST.TALK }); pmTouch_(); 1"); }
clock('2026-12-03T18:10:00'); ev('pmPickTick_(); 1'); call('api_pmList', [T.X, {}]);
rep(!job(k8).acceptedId && job(k8).status === '배차 협의중', '9b', '협의 중인 일감은 마감 지나도 자동 확정 안 함 (' + job(k8).status + ')');
// 9c 먼저 지원한 기사의 지원 줄이 다른 일로 고쳐졌어도(updatedAt 바뀜) 순서는 지원 시각대로
clock('2026-11-21T10:00:00');
const k9 = give(DX[0], '둘 다'); // 12-01 → 마감 11-30 18:00
clock('2026-11-21T10:01:00'); call('api_pmApply', [T.Y, k9, '']);
clock('2026-11-21T10:02:00'); call('api_pmApply', [T.Z, k9, '']);
clock('2026-11-22T08:00:00'); { const a = appOf(k9, 'Y'); ev("writeFields_(SH.PAPP, " + a._row + ", { updatedAt: nowText_() }); 1"); }
clock('2026-11-30T18:05:00'); ev('pmPickTick_(); 1');
rep(job(k9).acceptedId === D.Y, '9c', '지원 줄이 고쳐진 Y 도 먼저 지원한 순서대로 확정 (' + job(k9).acceptedId + ')');
// 9d 2시간 전 알림은 마감 시각으로 기억 → 마감 시각을 바꾸면 새 마감에 다시
clock('2026-11-21T11:00:00');
const k10 = give(DX[1], '둘 다'); // 12-02 → 마감 12-01 18:00
call('api_pmApply', [T.Y, k10, '']);
const s0 = alerts('P', 'pickSoon');
clock('2026-12-01T17:00:00'); ev('pmPickTick_(); 1'); ev('pmPickTick_(); 1');
const s1 = alerts('P', 'pickSoon');
ev("appSetPut_('pmPickCut', '18:30', ''); 1");
clock('2026-12-01T17:05:00'); ev('pmPickTick_(); 1');
const s2 = alerts('P', 'pickSoon');
ev("appSetPut_('pmPickCut', '18:00', ''); 1");
rep(s1 - s0 === 1 && s2 - s1 === 1, '9d', '같은 마감엔 한 번 · 마감 시각이 바뀌면 다시 알림 (' + [s0, s1, s2] + ')');
// 9e 묶음 지원에 선착순 코드 · 내가 골라서 코드가 섞이면 코드마다 따로
clock('2026-11-21T12:00:00');
const ja = give(DX[2], '선착순'), jb = 'JTEST9E'; // 기사는 노선 통째로 1건만 올림 → 같은 묶음의 다른 코드(옛 자료 · 다른 길)를 시트에 직접 만들어 섞인 묶음 확인
ev("(function(){ var o = readAll_(SH.PJOB).filter(function (x) { return x.id === '" + ja + "'; })[0]; var n = {}; Object.keys(o).forEach(function (k) { if (k !== '_row') n[k] = o[k]; }); n.id = 'JTEST9E'; n.pick = ''; appendObj_(SH.PJOB, n); pmTouch_(); })(); 1");
const ap0 = alerts('P', 'apply');
r = call('api_pmApplyMany', [T.X, [ja, jb], '']);
rep(r.ok && r.mine === 1 && !r.confirmed && job(ja).acceptedId === D.X && job(jb).status === '모집 중' && alerts('P', 'apply') - ap0 === 1, '9e', '선착순 코드만 바로 확정 · 나머지는 지원 (' + JSON.stringify(r) + ')');

// 9f (S777-3) 마감 뒤 기다리던 본인이 다시 누르면 「이미 확정」이 아니라 내 확정으로
const DY = '2026-12-05'; call('adm_schSave', [tok, [{ row: D.P, date: DY, value: '527AB', old: '' }, { row: D.Y, date: DY, value: '휴무', old: '' }]]);
clock('2026-11-22T10:00:00'); const k12 = give(DY, '둘 다'); call('api_pmApply', [T.Y, k12, '']);
clock('2026-12-04T18:02:00'); r = call('api_pmApply', [T.Y, k12, '']);
rep(r.ok && r.confirmed === true && job(k12).acceptedId === D.Y, '9f', '기다리던 본인이 다시 지원 → 내 확정으로 안내 (' + JSON.stringify(r) + ')');
// 9g (S777-3) 묶음 확인이 먼저: 다른 카드 코드를 섞으면 아무것도 확정하지 않고 막힘
r = call('api_pmApplyMany', [T.Z, [k12, j1], '']);
rep(r.ok === false && /같은 일감 카드/.test(r.msg || ''), '9g', '다른 카드 섞으면 먼저 막힘 (' + (r.msg || '') + ')');
clock('2026-11-20T10:00:00');

// 10 사무실 설정: 끄면 모두 「내가 골라서」 · 화면 숨김
const cfg0 = call('adm_pmCfg', [tok]);
rep(cfg0.ok && cfg0.cfg.pickOn === true && cfg0.cfg.pickCut === '18:00', '10a', '설정 읽기 pickOn · pickCut');
const base = Object.assign({}, cfg0.cfg);
let sv = call('adm_pmCfg', [tok, Object.assign({}, base, { pickOn: true, pickCut: '25:00' })]);
rep(sv.ok === false, '10b', '틀린 마감 시각은 저장 안 됨');
sv = call('adm_pmCfg', [tok, Object.assign({}, base, { pickOn: false, pickCut: '17:30' })]);
rep(sv.ok && sv.cfg.pickOn === false && sv.cfg.pickCut === '17:30', '10c', '끔 · 17:30 저장');
f = call('api_pmForm', [T.P]); rep(f.pickOn === false, '10d', '끄면 기사앱 체크 숨김 (pickOn false)');
const j8 = give(DAYS[7], '선착순');
rep(job(j8).pick === '', '10e', '끈 동안 올린 일감은 「내가 골라서」로 저장');
call('adm_pmCfg', [tok, Object.assign({}, base, { pickOn: true, pickCut: '18:00' })]);
ev("appendObj_(SH.PJOB, { id: 'JOFF', status: PST.OPEN, posterId: '" + D.P + "', poster: '기사P', kind: '야간', date: '2026-12-01', campId: '" + C1 + "', camp: '군포1캠프', route: '527A', price: 1100, pick: '선착순', createdAt: nowText_(), updatedAt: nowText_() }); pmTouch_(); 1");
call('adm_pmCfg', [tok, Object.assign({}, base, { pickOn: false, pickCut: '18:00' })]);
rep(J("pmPickOf_(readAll_(SH.PJOB).filter(function (x) { return x.id === 'JOFF'; })[0])") === '', '10f', '끄면 이미 「선착순」인 일감도 지원만 (pmPickOf_ = 내가 골라서)');
call('adm_pmCfg', [tok, Object.assign({}, base, { pickOn: true, pickCut: '18:00' })]);

// 11 사무실 일감은 그대로 (선착순 · pick 무시)
rep(J("pmPickOf_({ byOffice: 'Y', pick: '둘 다', date: '2026-12-01' })") === '' && J("pmPickOf_({ parentId: 'J1', pick: '선착순' })") === '', '11', '사무실 일감 · 나눈 조각은 확정 방법 해당 없음');
// 12 마감 시각 계산 (전날)
rep(J("pmPickAt_({ date: '2026-12-01' })") === '2026-11-30 18:00:00' && J("pmPickAtText_({ date: '2026-12-01' })") === '11/30 18:00', '12', '「둘 다」 마감 = 배차일 전날 18:00');
// 13 모르는 값은 「내가 골라서」
rep(J("pmPickNorm_('아무거나')") === '' && J("pmPickNorm_('둘 다')") === '둘 다', '13', '모르는 값 = 내가 골라서');

const bad = R.filter((x) => !x).length;
console.log(bad ? '실패 ' + bad + ' / ' + R.length : 'OK ' + R.length + ' 모두 통과'); process.exit(bad ? 1 : 0);
