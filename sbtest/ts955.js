// (S955) 선착순 · 둘 다로 자동 확정된 품앗이가 스케줄 · 정산 기록에 안 이어지던 것 · 노선 이관 때 사유 적은 물량조율 이슈가 지워지던 것
//  사용: node sbtest/ts955.js <runner-allinone 폴더>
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
let tok = fresh().__sbLogin('boss', true).token;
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

const cell = (id, dt) => J("(function () { var L = schSheet_().getDataRange().getValues(), h = schHeader_(), c = h.dates['" + dt + "'], r = L.filter(function (x) { return x[h.fixed['행ID']] === '" + id + "'; })[0]; return r ? String(r[c]) : ''; })()");
const usage = () => J("stlRead_('stl_usage').filter(function (r) { return /품앗이 자동/.test(r.memo); }).length");
const giveU = (dt, pick, useId) => { const id = give(dt, pick); if (useId) ev("(function () { var j = pmJobById_('" + id + "'); writeFields_(SH.PJOB, j._row, { useId: '" + useId + "' }); pmTouch_(); return 1; })()"); return id; };
// 1 선착순
let id = giveU(DAYS[0], '선착순'); let r = call('api_pmApply', [T.X, id, '']);
rep(r.confirmed === true && cell(D.P, DAYS[0]) === '휴무' && cell('PM' + D.X, DAYS[0]) === '군포1 527AB', '1', '선착순 확정 → 맡긴 기사 휴무 · 받은 기사 줄 「' + cell(D.P, DAYS[0]) + ' / ' + cell('PM' + D.X, DAYS[0]) + '」');
r = call('adm_pmAction', [tok, id, 'cancel', '']); rep(r.ok && cell(D.P, DAYS[0]) === '527AB' && !cell('PM' + D.X, DAYS[0]), '2', '취소하면 원래대로 「' + cell(D.P, DAYS[0]) + '」');
// 4 맡긴 기사 아이디로 배송: 정산 아이디 사용 기록
const u0 = usage(); id = giveU(DAYS[3], '선착순', '주는 기사 아이디'); r = call('api_pmApply', [T.Z, id, '']);
rep(r.confirmed === true && usage() === u0 + 1 && cell(D.P, DAYS[3]) === '527AB', '4', '맡긴 기사 아이디로 배송 → 정산 아이디 사용 기록 ' + u0 + ' → ' + usage());
// 3 둘 다: 마감 지나 5분 작업이 확정
id = giveU(DAYS[1], '둘 다'); call('api_pmApply', [T.Y, id, '']); rep(job(id).status !== '배차 확정' && cell(D.P, DAYS[1]) === '527AB', '3a', '마감 전에는 그대로');
clock('2026-11-23T18:01:00'); ev('pmPickTick_(); 1'); rep(job(id).status === '배차 확정' && cell(D.P, DAYS[1]) === '휴무', '3b', '「둘 다」 마감 자동 확정 → 맡긴 기사 휴무 「' + cell(D.P, DAYS[1]) + '」');
// 5 노선 이관: 사유 적은 물량조율 이슈 (이틀 · 뺀 노선 527B)
const L = () => J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.result === '물량조율'; }).map(function (x) { return [x.date, x.end || x.date, x.cut, x.reason, x.kind]; })");
r = call('adm_schIssueSave', [tok, { id: '', driverId: D.P, date: DAYS[5], end: DAYS[6], result: '물량조율', cut: '527B', kind: '차량고장', reason: '적은 사유', sub: '', subWho: '', force: true }]);
const a = JSON.stringify(L()); rep(r.ok && cell(D.P, DAYS[5]) === '527A', '5a', '준비 ' + a + ' ' + cell(D.P, DAYS[5]));
r = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '527', toNum: '627', date: DAYS[6], toCampId: C1 }, false]);
let b = L(); rep(r.ok && cell(D.P, DAYS[6]) === '627A' && b.length === 2 && b.every((x) => x[3] === '적은 사유' && x[4] === '차량고장') && b.some((x) => x[0] === DAYS[6] && x[2] === '627B'), '5b', '이관 뒤에도 사유 그대로 · 뺀 노선은 새 번호 ' + JSON.stringify(b));
const mv = J("rcRows_(true).filter(function (x) { return x.kind === RCK.MOVE && x.status === RCS.WAIT; })[0].id");
r = call('adm_rcCancel', [tok, mv]); b = L(); rep(r.ok && cell(D.P, DAYS[6]) === '527A' && b.every((x) => x[3] === '적은 사유' && x[2] === '527B') && b.length >= 1, '5c', '이관을 취소해도 사유 그대로 ' + JSON.stringify(b));
// 6 겹치는 새 이슈가 옛 이슈를 밀어낼 때 대신 뛴 기사 칸
const DD = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-14', '2026-12-15'], c2 = [];
DD.forEach((dt) => { c2.push({ row: D.P, date: dt, value: '527AB', old: '' }, { row: D.X, date: dt, value: '휴무', old: '' }, { row: D.Y, date: dt, value: '휴무', old: '' }, { row: D.W, date: dt, value: '530A', old: '' }); });
call('adm_schSave', [tok, c2]);
const iss = (k, d, e, result, subK, cut) => call('adm_schIssueSave', [tok, { id: '', driverId: D[k], date: d, end: e, result, cut: cut || '', kind: '차량고장', reason: 'r', sub: subK ? '업체백업' : '', subWho: subK ? NM[subK] : '', force: true }]);
r = iss('P', DD[0], DD[0], '노쇼', 'X'); const x1 = cell(D.X, DD[0]); r = iss('P', DD[0], DD[0], '병가', 'Y');
rep(/527AB/.test(x1) && cell(D.X, DD[0]) === '휴무' && cell(D.Y, DD[0]) === x1 && r.cells.some((c) => c.row === D.X && c.value === '휴무'), '6a', '대체 기사가 바뀌는 새 이슈 → 앞 기사 칸 되돌림 「' + x1 + ' → ' + cell(D.X, DD[0]) + '」');
r = call('adm_schIssueDel', [tok, r.issue.id]); rep(r.ok && cell(D.P, DD[0]) === '527AB' && cell(D.Y, DD[0]) === '휴무', '6b', '새 이슈를 지우면 모두 처음 값');
iss('P', DD[1], DD[1], '노쇼', 'X'); r = iss('P', DD[1], DD[1], '병가', 'X'); const x2 = cell(D.X, DD[1]); r = call('adm_schIssueDel', [tok, r.issue.id]);
rep(/527AB/.test(x2) && cell(D.X, DD[1]) === '휴무', '6c', '같은 대체 기사로 다시 등록했다 지움 → 「' + x2 + ' → ' + cell(D.X, DD[1]) + '」');
iss('P', DD[2], DD[4], '노쇼', 'X'); r = iss('P', DD[3], DD[3], '병가', ''); const mid = cell(D.X, DD[3]), side = [cell(D.X, DD[2]), cell(D.X, DD[4])];
J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date >= '" + DD[2] + "' && x.date <= '" + DD[4] + "'; }).map(function (x) { return x.id; })").forEach((i) => call('adm_schIssueDel', [tok, i]));
rep(mid === '휴무' && side.every((v) => /527AB/.test(v)) && [2, 3, 4].every((n) => cell(D.X, DD[n]) === '휴무' && cell(D.P, DD[n]) === '527AB'), '6d', '사흘 이슈 가운데 하루를 새 이슈로 → 셋 다 지우면 모두 처음 값 ' + JSON.stringify([mid, side, [2, 3, 4].map((n) => cell(D.X, DD[n]))]));
iss('P', DD[5], DD[5], '노쇼', ''); r = iss('P', DD[5], DD[5], '물량조율', '', '527B'); const pm1 = cell(D.P, DD[5]); r = call('adm_schIssueDel', [tok, r.issue.id]);
rep(pm1 === '527A' && cell(D.P, DD[5]) === '527AB', '6e', '노쇼 날을 물량조율로 새로 등록 → 칸도 바뀌고, 지우면 처음 값 「' + pm1 + ' → ' + cell(D.P, DD[5]) + '」');
// 7 손으로 고친 칸 때문에 돌아온 대체 기사 칸도 이슈를 다시 봄
const pi = (dt) => J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date === '" + dt + "'; }).map(function (x) { return x.result + ' ' + x.cut; })");
call('adm_schSave', [tok, [{ row: D.P, date: DD[6], value: '527A', old: '527AB' }]]); const p0 = pi(DD[6]);
iss('W', DD[6], DD[6], '노쇼', 'P'); const pc = cell(D.P, DD[6]); const wc = cell(D.W, DD[6]);
r = call('adm_schSave', [tok, [{ row: D.W, date: DD[6], value: '휴무', old: wc }]]);
rep(/530A/.test(pc) && cell(D.P, DD[6]) === '527A' && p0.length === 1 && pi(DD[6]).length === 1, '7', '대체로 뛰던 기사가 원래 칸으로 돌아오면 그 기사 이슈도 다시 ' + JSON.stringify([p0, pc, cell(D.P, DD[6]), pi(DD[6])]));
const sy = r.issueSync || {}; rep(!(sy.created || []).concat(sy.changed || []).some((x) => (sy.removed || []).indexOf(x.id) >= 0), '8', '지운 이슈가 새 이슈 목록에 같이 오지 않음');
// 9 대체 기사가 있는 물량조율 이슈 + 노선 이관 (검토에서 나온 것) — 이슈 · 대체 · 기억해 둔 원래 칸이 모두 새 번호로 남고, 지우면 새 번호 원래 칸으로
const EE = ['2026-12-21', '2026-12-22', '2026-12-23'], c3 = [];
EE.forEach((dt) => { c3.push({ row: D.P, date: dt, value: '527AB', old: '' }, { row: D.X, date: dt, value: '휴무', old: '' }); }); call('adm_schSave', [tok, c3]);
iss('P', EE[0], EE[2], '물량조율', 'X', '527B'); const xs = EE.map((d) => cell(D.X, d));
call('adm_schSave', [tok, [{ row: D.X, date: EE[2], value: '530A', old: xs[2] }]]); // 사람이 고친 대체 기사 칸
r = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '527', toNum: '727', date: EE[1], toCampId: C1 }, false]);
const I9 = () => J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date >= '" + EE[0] + "' && x.date <= '" + EE[2] + "'; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (x) { return [x.date, x.end || x.date, x.cut, x.reason, x.subWho]; })");
b = I9(); rep(r.ok && b.length === 2 && b[1][0] === EE[1] && b[1][1] === EE[2] && /^727B/.test(b[1][2]) && b.every((x) => x[3] === 'r' && x[4]) && cell(D.X, EE[2]) === '530A' && /727B/.test(cell(D.X, EE[1])), '9a', '대체 기사까지 그대로 · 사람이 고친 칸은 안 덮음 ' + JSON.stringify([b, EE.map((d) => cell(D.X, d))]));
J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date >= '" + EE[0] + "' && x.date <= '" + EE[2] + "'; }).map(function (x) { return x.id; })").forEach((i) => call('adm_schIssueDel', [tok, i]));
rep(JSON.stringify(EE.map((d) => cell(D.P, d))) === '["527AB","727AB","727AB"]' && cell(D.X, EE[1]) === '휴무', '9b', '지우면 이관 뒤 번호의 원래 칸 ' + JSON.stringify(EE.map((d) => cell(D.P, d))));
// 10 품앗이로 맡긴 뒤 이관 → 취소하면 새 번호 원래 칸
clock('2026-12-20T10:00:00'); tok = fresh().__sbLogin('boss', true).token; ['P', 'Z'].forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); }); call('adm_schSave', [tok, [{ row: D.P, date: '2026-12-28', value: '727AB', old: '' }]]);
r = call('api_pmGive', [T.P, { date: '2026-12-28', codes: ['727A', '727B'], price: 1100, pick: '선착순' }]); id = r.ids && r.ids[0]; if (!id) console.log(JSON.stringify(r)); call('adm_schSave', [tok, [{ row: D.Z, date: '2026-12-28', value: '휴무', old: '' }]]);
const c10 = cell(D.P, '2026-12-28');
if (id) { call('api_pmApply', [T.Z, id, '']); }
call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '727', toNum: '827', date: '2026-12-27', toCampId: C1 }, false]);
if (id) call('adm_pmAction', [tok, id, 'cancel', '']);
rep(!!id && cell(D.P, '2026-12-28') === '827AB', '10', '맡긴 뒤 이관하고 품앗이를 취소 → 새 번호 원래 칸 「' + c10 + ' → ' + cell(D.P, '2026-12-28') + '」');
// 11 병가 사유를 적은 기사를 대체로 넣어도 그 병가 이슈는 남음
const F1 = '2026-12-29'; call('adm_schSave', [tok, [{ row: D.W, date: F1, value: '530A', old: '' }, { row: D.X, date: F1, value: '출근', old: '' }]]);
r = iss('X', F1, F1, '병가', ''); iss('W', F1, F1, '노쇼', 'X');
rep(J("schIssues_().filter(function (x) { return x.driverId === '" + D.X + "' && x.date === '" + F1 + "'; }).map(function (x) { return x.result + x.reason; })").join() === '병가r', '11', '사유 적은 병가 이슈는 다른 기사 이슈 때문에 지워지지 않음');
// 12 (S957) 물량조율 이슈가 있는 날 남은 회전을 품앗이로 맡긴 뒤 다른 기사 칸을 고쳐도 뺀 회전에 맡긴 회전이 섞이지 않음
const G1 = '2026-12-30', G2 = '2026-12-31', pmTo = (dt, route, k) => call('adm_pmCreate', [tok, { posterId: D.P, date: dt, kind: '주간', time: '', campId: C1, route, area: '', qty: '', top: '', price: '1100', pay: '', useId: '', desc: '', secret: '', mode: 'confirm', toId: D[k], memo: '' }]);
const cuts = (dt) => J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date <= '" + dt + "' && (x.end || x.date) >= '" + dt + "'; }).map(function (x) { return x.cut + '/' + x.reason; })").join();
[G1, G2].forEach((dt) => call('adm_schSave', [tok, [{ row: D.P, date: dt, value: '827AB', old: '' }, { row: D.X, date: dt, value: '휴무', old: '' }, { row: D.Z, date: dt, value: '휴무', old: '' }, { row: D.W, date: dt, value: '530A', old: '' }]]));
const i12 = iss('P', G1, G1, '물량조율', 'X', '827B'), k0 = cuts(G1); r = pmTo(G1, '827A(D1)', 'Z');
call('adm_schSave', [tok, [{ row: D.W, date: G1, value: '휴무', old: '530A' }]]); const k1 = cuts(G1);
call('adm_schIssueDel', [tok, i12.issue.id]);
rep(r.ok && k0 === '827B/r' && k1 === k0 && cell(D.X, G1) === '휴무' && /^827A ?\(D2,F3\),827B$/.test(cell(D.P, G1)), '12a', '대신 뛴 기사가 있는 이슈 「' + k0 + ' → ' + k1 + '」 · 지우면 대신 뛴 기사 칸 ' + cell(D.X, G1) + ' · 맡긴 기사 칸 ' + cell(D.P, G1));
call('adm_pmAction', [tok, r.id || (r.job || {}).id, 'cancel', '']); rep(cell(D.P, G1) === '827AB', '12c', '이슈를 지운 뒤 품앗이도 취소하면 처음 칸 ' + cell(D.P, G1));
iss('P', G2, G2, '물량조율', '', '827AB(D1)'); const k2 = cuts(G2); r = pmTo(G2, '827AB(D2)', 'Z');
call('adm_schSave', [tok, [{ row: D.W, date: G2, value: '휴무', old: '530A' }]]);
rep(r.ok && !!k2 && cuts(G2) === k2, '12b', '한 회전을 뺀 날 다른 회전을 맡김 「' + k2 + ' → ' + cuts(G2) + '」 ' + (r.msg || ''));
// 13 (S957) 한 회전을 맡긴 날 노쇼를 등록하고 품앗이부터 취소 → 이슈를 지우면 맡겼던 회전까지 처음대로 · 그 뒤 다시 맡겼다 취소해도 처음대로
const G3 = '2026-12-28'; call('adm_schSave', [tok, [{ row: D.P, date: G3, value: '827AB', old: cell(D.P, G3) }, { row: D.Z, date: G3, value: '휴무', old: cell(D.Z, G3) }]]);
r = pmTo(G3, '827AB(D2)', 'Z'); const g0 = cell(D.P, G3), i13 = iss('P', G3, G3, '노쇼', ''); call('adm_pmAction', [tok, r.id, 'cancel', '']); call('adm_schIssueDel', [tok, i13.issue.id]);
rep(/D1/.test(g0) && cell(D.P, G3) === '827AB', '13a', '맡김 「' + g0 + '」 → 노쇼 → 품앗이 취소 → 이슈 삭제 「' + cell(D.P, G3) + '」');
r = pmTo(G3, '827AB(D2)', 'Z'); const g1 = cell(D.P, G3); call('adm_pmAction', [tok, r.id, 'cancel', '']);
rep(g1 === g0 && cell(D.P, G3) === '827AB', '13b', '같은 날 다시 맡겼다 취소 「' + g1 + ' → ' + cell(D.P, G3) + '」');
// 14 (S959) 노선을 품앗이 둘로 나눠 맡긴 날 물량조율 이슈 → 지우면 뺀 회전이 돌아오고 · 품앗이를 다 취소하면 처음 칸
const G4 = '2027-01-04'; ['P', 'X', 'Z', 'W', 'Y'].forEach((k) => call('adm_schSave', [tok, [{ row: D[k], date: G4, value: k === 'P' ? '827ABCD' : '휴무', old: cell(D[k], G4) }]]));
const ja = pmTo(G4, '827A', 'Z'), jb = pmTo(G4, '827B', 'X'), h0 = cell(D.P, G4), i14 = iss('P', G4, G4, '물량조율', '', '827D'), h1 = cell(D.P, G4); call('adm_schIssueDel', [tok, i14.issue.id]);
const h2 = cell(D.P, G4), n14 = cuts(G4); [ja, jb].forEach((x) => call('adm_pmAction', [tok, x.id, 'cancel', '']));
rep(ja.ok && jb.ok && h0 === '827CD' && h1 === '827C' && h2 === '827CD' && !n14 && cell(D.P, G4) === '827ABCD', '14', [h0, h1, h2, n14, cell(D.P, G4)].join(' → '));
// 15 (S959) 품앗이를 올렸다 취소한 날 · 대신 뛴 기사 칸을 손으로 고쳤으면 이슈를 지워도 그대로
const G5 = '2027-01-05'; [['P', '827AB'], ['X', '휴무'], ['Z', '휴무']].forEach(([k, v]) => call('adm_schSave', [tok, [{ row: D[k], date: G5, value: v, old: cell(D[k], G5) }]]));
r = pmTo(G5, '827A', 'Z'); call('adm_pmAction', [tok, r.id, 'cancel', '']); const i15 = iss('P', G5, G5, '병가', 'X'), x15 = cell(D.X, G5);
call('adm_schSave', [tok, [{ row: D.X, date: G5, value: '827A', old: x15 }]]); call('adm_schIssueDel', [tok, i15.issue.id]);
rep(/827AB/.test(x15) && cell(D.X, G5) === '827A' && cell(D.P, G5) === '827AB', '15', '대신 뛴 기사 칸 「' + x15 + ' → 손으로 827A → ' + cell(D.X, G5) + '」');
// 16 (S959) 사유 적은 물량조율 이슈: 뺀 회전을 다른 기사가 뛰고 있어도, 남은 회전을 품앗이로 맡겼다고 이슈가 지워지지 않음
const G6 = '2027-01-06'; [['P', '827AB'], ['Y', '827B(D2)'], ['Z', '휴무']].forEach(([k, v]) => call('adm_schSave', [tok, [{ row: D[k], date: G6, value: v, old: cell(D[k], G6) }]]));
iss('P', G6, G6, '물량조율', '', '827B(D2)'); const k6 = cuts(G6); r = pmTo(G6, '827A(D1)', 'Z');
rep(r.ok && /\/r/.test(k6) && cuts(G6) === k6, '16', '「' + k6 + ' → ' + cuts(G6) + '」 ' + (r.msg || ''));
// 17~21 (S959) 이슈를 고쳐 저장 · 같은 날 품앗이 두 건 · 대신 뛴 기사가 다시 맡긴 날 — 다 되돌리면 처음 칸
const pmX = (dt, route, k) => call('adm_pmCreate', [tok, { posterId: D.X, date: dt, kind: '주간', time: '', campId: C1, route, area: '', qty: '', top: '', price: '1100', pay: '', useId: '', desc: '', secret: '', mode: 'confirm', toId: D[k], memo: '' }]);
const edit = (I, o) => call('adm_schIssueSave', [tok, Object.assign({ id: I.id, driverId: I.driverId, date: I.date, end: I.end || I.date, result: I.result, cut: I.cut, kind: '차량고장', reason: 'r', sub: I.sub, subWho: I.subWho, force: true }, o)]);
const gone = (x) => call('adm_pmAction', [tok, x.id, 'cancel', '']), del = (id) => call('adm_schIssueDel', [tok, id]);
const day0 = (d, v) => [['P', v], ['X', '휴무'], ['Z', '휴무'], ['W', '휴무']].forEach(([k, x]) => call('adm_schSave', [tok, [{ row: D[k], date: d, value: x, old: cell(D[k], d) }]]));
const both = (d) => cell(D.P, d) + '/' + cell(D.X, d);
{ const d = '2027-01-11'; day0(d, '827AB'); const I = iss('P', d, d, '병가', 'X').issue, j = pmTo(d, '827AB', 'Z'); edit(I, { reason: 'r2' }); const a = both(d); del(I.id); gone(j); rep(j.ok && a === '병가/휴무' && both(d) === '827AB/휴무', '17', '병가 + 대체 → 품앗이 → 사유만 고침 「' + a + '」 → 다 되돌리면 ' + both(d)); }
{ const d = '2027-01-12'; day0(d, '827AB'); const I = iss('P', d, d, '물량조율', 'X', '827A').issue, j = pmTo(d, '827B', 'Z'); edit(I, { cut: '827B' }); const a = both(d); del(I.id); gone(j); rep(j.ok && a === '827A/휴무' && both(d) === '827AB/휴무', '18', '뺀 노선을 맡긴 노선으로 고침 「' + a + '」 → 다 되돌리면 ' + both(d)); }
{ const d = '2027-01-13'; day0(d, '827ABCD'); const j = pmTo(d, '827A', 'Z'), j2 = pmTo(d, '827B', 'W'), I = iss('P', d, d, '물량조율', 'X', '827D').issue; gone(j); const a = both(d), k = cuts(d); del(I.id); gone(j2); rep(j.ok && j2.ok && a === '827AC/827D' && k === '827D/r' && both(d) === '827ABCD/휴무', '19', '품앗이 둘 중 하나만 취소 「' + a + ' · ' + k + '」 → 다 되돌리면 ' + both(d)); }
{ const d = '2027-01-14'; day0(d, '827AB'); const j = pmTo(d, '827A', 'Z'); call('adm_schSave', [tok, [{ row: D.P, date: d, value: '병가', old: cell(D.P, d) }]]); gone(j); J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date === '" + d + "'; }).map(function (x) { return x.id; })").forEach(del); rep(j.ok && both(d) === '827AB/휴무' && !cuts(d), '20', '맡긴 날 칸에 병가를 직접 넣음 → 다 되돌리면 ' + both(d)); }
{ const d = '2027-01-15'; day0(d, '827AB'); const I = iss('P', d, d, '병가', 'X').issue, j = pmX(d, '827A', 'Z'); const a = both(d); del(I.id); const b1 = both(d); gone(j); rep(j.ok && a === '병가/827B' && b1 === '827AB/휴무' && both(d) === b1, '21', '대신 뛴 기사가 다시 맡긴 날 「' + a + ' → ' + b1 + ' → ' + both(d) + '」'); }
// (S960) 재검토에서 나온 것
const mine = (d) => J("schIssues_().filter(function (x) { return x.driverId === '" + D.P + "' && x.date === '" + d + "'; }).map(function (x) { return x.id; })");
{ const d = '2027-01-16'; day0(d, '827A'); call('adm_schSave', [tok, [{ row: D.P, date: d, value: '827AB', old: '827A' }]]); const j = pmTo(d, '827A(D1)', 'Z'), j2 = pmTo(d, '827A(D2)', 'W'); iss('P', d, d, '물량조율', '', '827A(D2)'); gone(j2); gone(j); const a = both(d); mine(d).forEach(del); rep(j.ok && j2.ok && a === '827A(D1,F3),827B/휴무' && both(d) === '827AB/휴무' && !cuts(d), '22', '같은 노선을 회전별로 둘 맡긴 날 「' + a + '」 → 다 되돌리면 ' + both(d)); }
{ const d = '2027-01-17'; day0(d, '827AB'); const j = pmTo(d, '827A', 'Z'), I = iss('P', d, d, '병가', 'X').issue; ev("(function () { var sh = schIssueSheet_(), x = schIssues_().filter(function (y) { return y.id === '" + I.id + "'; })[0]; delete x.orig['@sub'].put; issWriteRow_(sh, x); return 1; })()"); const a = both(d); del(I.id); const b1 = both(d); gone(j); rep(j.ok && a === '병가/827B' && b1 === '827B/휴무' && both(d) === '827AB/휴무', '23', '넣은 글자를 안 적어 둔 예전 이슈 「' + a + ' → ' + b1 + ' → ' + both(d) + '」'); }
{ const d = '2027-01-18'; day0(d, '827AB'); const I = iss('P', d, d, '물량조율', '', '827A').issue, j = pmTo(d, '827B', 'Z'), j2 = pmX(d, '530A', 'P'), a = cuts(d); gone(j); const b1 = cuts(d); del(I.id); rep(j.ok && j2.ok && a === '827A/r' && b1 === a && both(d) === '827AB/휴무', '24', '남은 노선을 맡기고 남의 품앗이를 받아도 사유 그대로 「' + a + ' → ' + b1 + '」 → ' + both(d)); }
{ const d = '2027-01-19'; day0(d, '827AB'); const j = pmTo(d, '827A', 'Z'), I = iss('P', d, d, '물량조율', 'X', '827B').issue, j2 = pmX(d, '827B', 'W'); edit(I, { cut: '827A' }); gone(j2); const a = both(d); del(I.id); gone(j); rep(j.ok && j2.ok && a === '827B/휴무' && both(d) === '827AB/휴무', '25', '대신 뛴 기사가 맡긴 몫을 뺀 노선에서 빼면 되살아나지 않음 「' + a + ' → ' + both(d) + '」'); }
{ const d = '2027-01-20'; day0(d, '827AB'); const I = iss('P', d, d, '병가', 'X').issue; ev("(function () { var sh = schIssueSheet_(), x = schIssues_().filter(function (y) { return y.id === '" + I.id + "'; })[0]; delete x.orig['@sub'].put; issWriteRow_(sh, x); return 1; })()"); const j = call('adm_pmCreate', [tok, { posterId: D.P, date: d, kind: '주간', time: '', campId: C1, route: '827B', area: '', qty: '', top: '', price: '1100', pay: '', useId: '', desc: '', secret: '', mode: 'open', toId: '', memo: '' }]); call('adm_schSave', [tok, [{ row: D.X, date: d, value: '827A', old: '827AB' }]]); del(I.id); rep(both(d) === '827AB/827A', '26', '예전 이슈: 모집만 해 둔 날 손으로 고친 대신 뛴 칸은 그대로 「' + both(d) + '」 ' + (j.ok || j.msg)); }
console.log(R.every(Boolean) ? '\n모두 정상 / ' + R.length : '\n문제 있음'); process.exit(R.every(Boolean) ? 0 : 1);
