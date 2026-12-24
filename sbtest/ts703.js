// (S703) 품앗이 나누기: 사무실이 맡겨진 일감 하나를 노선 글자 × 회전별로 여러 기사에게 나눠 바로 확정
//  사용: node sbtest/ts703.js <runner-allinone 폴더>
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

// 2 나누기 창
let g = call('adm_pmSplitGet', [tok, PID]);
rep(g.ok && g.rots.join() === 'D1,D2,F3' && g.codes.join() === '527A,527B' && g.leftN === 6 && g.live, '2', '창: 회전 D1·D2·F3 · 코드 527A·527B · 미배정 6칸 ' + JSON.stringify({ r: g.rots, c: g.codes, n: g.leftN }));
const dX = g.drivers.find((x) => x.id === D.X), dY = g.drivers.find((x) => x.id === D.Y);
rep(dX && dX.applied && dX.off && dY && dY.off && !g.drivers.some((x) => x.id === D.P || x.id === D.Q), '2b', '고를 기사: X(지원함 · 휴무) · Y(휴무) · 맡긴 P · 출근 Q 빠짐');

// 3 맡긴 ID 두 명 → 막힘
const pl = (a) => a.map(([code, rot, k, give]) => ({ code, rot, driverId: D[k], useId: give ? '주는 기사 아이디' : '받는 기사 아이디' }));
let r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527B', 'D1', 'Y', 1]])]);
rep(r.ok === false && /모든 칸/.test(r.msg), '3', '(S705) 맡긴 ID 두 명은 되지만 모든 칸 배정 필요: ' + (r.msg || '').slice(0, 30));
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'Q']])]);
rep(r.ok === false && /출근/.test(r.msg), '3b', '그날 다른 캠프 출근 기사(Q 안양1 530A) 막힘: ' + (r.msg || '').slice(0, 40));
rep(jobs().find((j) => j.id === PID).status === '모집 중' && !kids(PID).length, '3c', '막히면 아무것도 안 바뀜');

// 4 527A 전부 → X · 527B D1·D2 → Y · 527B F3 미배정
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y']])]);
rep(r.ok && r.made === 2 && r.leftN === 1 && r.left === '527B (F3)', '4', '저장: 조각 2 · 미배정 527B (F3) ' + JSON.stringify(r));
pj = jobs().find((j) => j.id === PID);
let K = kids(PID);
const kX = K.find((j) => j.acceptedId === D.X), kY = K.find((j) => j.acceptedId === D.Y);
rep(pj.status === '모집 마감' && pj.split === '나눔', '4b', '원래 일감 = 모집 마감 · 나눔');
rep(kX && kX.route === '527A' && kX.rot === '' && kY && kY.route === '527B' && kY.rot === '527B (D1,D2)' && +kY.urg === 400, '4c', '조각: X 527A(전 회전) · Y 527B (D1,D2) · 할증 그대로 ' + JSON.stringify(K.map((k) => [k.route, k.rot, k.urg])));
rep(pmCell('X') === '군포1 527A' && pmCell('Y') === '군포1 527B(D1,D2)', '4d', '받은 기사 품앗이 줄: ' + JSON.stringify([pmCell('X'), pmCell('Y')]));
rep(cell('P') === '527B (F3)', '4e', '맡긴 기사 칸: 527AB → 「527B (F3)」(미배정 회전만 남음) · ' + cell('P'));
rep(J("readAll_(SH.PAPP).filter(function (a) { return a.driverId === '" + D.X + "'; }).map(function (a) { return a.jobId + ':' + a.status; })").join() === kX.id + ':확정', '4f', 'X 의 원래 지원이 조각으로 옮겨져 확정 (미선정 따로 안 남음)');
g = call('adm_pmSplitGet', [tok, PID]);
rep(g.leftN === 1 && g.cells['527B|D1'].driverId === D.Y && g.cells['527A|F3'].driverId === D.X && !g.cells['527B|F3'], '4g', '다시 열면 배정 그대로 · 527B F3 미배정');
const open1 = J("pmAdminOpen_(['" + DT + "'])");
rep(open1.length === 1 && open1[0].st === '나눔' && open1[0].left === 1 && open1[0].route === '527B (F3)', '4h', '스케줄: 맡긴 기사 칸 「미배정」 표시 자료 ' + JSON.stringify(open1));
const lst = call('adm_pmList', [tok, { from: DT, to: DT }]);
rep(lst.jobs.find((x) => x.id === PID).split === 1 && lst.jobs.filter((x) => x.parentId === PID).length === 2, '4i', '품앗이 목록: 원래 일감 미배정 1 · 조각 2');
rep(call('adm_pmAction', [tok, PID, 'reopen', '']).ok === false, '4j', '나눈 원래 일감은 「다시 모집」 막힘');

// 5 미배정 F3 → Z (이어서 나누기) · 맡긴 기사 칸 휴무
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Z']])]);
rep(r.ok && r.made === 1 && r.kept === 2 && r.canceled === 0 && r.leftN === 0, '5', '이어서: 새 조각 1 · 그대로 2 ' + JSON.stringify(r));
rep(cell('P') === '휴무' && pmCell('Z') === '군포1 527B(F3)', '5b', '다 나눠짐 → 맡긴 기사 휴무 · Z 품앗이 줄 ' + JSON.stringify([cell('P'), pmCell('Z')]));
rep(!J("pmAdminOpen_(['" + DT + "'])").length, '5c', '미배정 없으면 스케줄 표시 없음');

// 6 Y 빼기(✕) → Y 조각만 취소 · 맡긴 기사 칸 「527B (D1,D2)」
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'F3', 'Z']])]);
rep(r.ok && r.canceled === 1 && r.kept === 2 && r.leftN === 2, '6', 'Y 뺌: 취소 1 · 그대로 2 · 미배정 2 ' + JSON.stringify(r));
rep(cell('P') === '527B (D1,D2)' && pmCell('Y') === '', '6b', '맡긴 기사 칸 되돌림: ' + JSON.stringify([cell('P'), pmCell('Y')]));

// 7 Z 가 기사앱에서 취소 → 조각만 취소 (다시 모집 아님)
const kZ = kids(PID).find((j) => j.acceptedId === D.Z);
r = call('api_pmCancelApply', [T.Z, kZ.id]);
const kZ2 = jobs().find((j) => j.id === kZ.id);
rep(r.ok && kZ2.status === '취소' && call('adm_pmSplitGet', [tok, PID]).leftN === 3, '7', 'Z 취소 → 조각 취소 · 미배정 3 (' + kZ2.status + ')');
rep(cell('P') === '527B' && pmCell('Z') === '', '7b', '맡긴 기사 칸 527B (전 회전 미배정) ' + JSON.stringify([cell('P'), pmCell('Z')]));

// 8 X 조각을 사무실이 「확정 풀기」 → 취소로
const kX2 = kids(PID).find((j) => j.acceptedId === D.X), apX = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + kX2.id + "'; })[0].id");
r = call('adm_pmAction', [tok, kX2.id, 'back', apX]);
rep(r.ok && jobs().find((j) => j.id === kX2.id).status === '취소' && cell('P') === '527AB', '8', '조각 확정 풀기 = 조각 취소 · 맡긴 기사 칸 527AB 로 ' + cell('P'));

// 9 맡긴 ID 한 명: 맡긴 기사 칸 그대로 · 정산 아이디 기록
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527A', 'D2', 'X', 1], ['527A', 'F3', 'X', 1], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']])]);
rep(r.ok && r.made === 2 && r.leftN === 0, '9', '맡긴 ID X + 자기 ID Y ' + JSON.stringify(r));
rep(cell('P') === '527A', '9b', '맡긴 ID 조각(527A)은 맡긴 기사 칸에 남음 (쿠팡 업로드가 맡긴 기사 아이디) · ' + cell('P'));
const use = J("stlRead_('stl_usage').map(function (u) { return u.cid + '>' + u.name; }).concat(stlRead_('stl_pmsplit').map(function (u) { return u.cid + '>' + u.name + '>' + u.route; }))");
rep(use.length === 1 && /pdrv01/.test(use[0]) && /기사X>527A/.test(use[0]), '9c', '(S705) 나눈 조각은 노선별 기록(stl_pmsplit) 1줄 (P 아이디 527A → X) ' + JSON.stringify(use));

// 10 기사앱 알림 문구에 회전
const al = J("readAll_(SH.PALERT).filter(function (a) { return a.driverId === '" + D.Y + "'; }).map(function (a) { return a.text; })");
rep(al.some((t) => /527B \(D1,D2\)/.test(t)), '10', 'Y 알림에 「527B (D1,D2)」 ' + JSON.stringify(al));

// 10b (S703-3 검토) 맡긴 ID 조각이 함께 있으면 다른 조각 하나만 사무실 취소 · 확정 풀기 막힘 (나누기 고치기로)
const kY9 = kids(PID).find((j) => j.acceptedId === D.Y), apY9 = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + kY9.id + "'; })[0].id");
r = call('adm_pmAction', [tok, kY9.id, 'cancel', '']);
const r9b = call('adm_pmAction', [tok, kY9.id, 'back', apY9]);
rep(r.ok === false && /나누기 고치기/.test(r.msg) && r9b.ok === false && jobs().find((j) => j.id === kY9.id).status === '배차 확정', '10b', '맡긴 ID 조각이 있으면 다른 조각 하나만 취소 · 확정 풀기 막힘');
r = call('api_pmCancelApply', [T.Y, kY9.id]);
rep(r.ok === false && /사무실/.test(r.msg) && jobs().find((j) => j.id === kY9.id).status === '배차 확정', '10d', '(S945) 기사가 앱에서 취소해도 같은 규칙으로 막힘 ' + r.msg);
r = call0('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1]])]);
rep(r.ok === false && /다시 열어/.test(r.msg), '10c', 'ver 없이 저장 → 막힘');

// 11 (검토 반영) 창을 연 뒤 배정이 바뀌면 저장 막힘 · 한 기사 아이디 섞임 · 맡긴 ID 인데 미배정 · 3명 넘음 · 조각 남은 원래 일감 취소
g = call('adm_pmSplitGet', [tok, PID]);
const full = pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']]);
r = call('adm_pmSplitSave', [tok, PID, full, g.ver + 'x']);
rep(r.ok === false && /다시 열어/.test(r.msg), '11', '다른 곳에서 바뀜 → 막힘: ' + (r.msg || '').slice(0, 30));
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527A', 'D2', 'X'], ['527A', 'F3', 'X'], ['527B', 'D1', 'Y'], ['527B', 'D2', 'Y'], ['527B', 'F3', 'Y']]), g.ver]);
rep(r.ok === false && /섞여/.test(r.msg), '11b', '한 기사 자기·맡긴 ID 섞임 막힘');
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527A', 'D2', 'X', 1], ['527A', 'F3', 'X', 1], ['527B', 'D1', 'Y']]), g.ver]);
rep(r.ok === false && /모든 칸/.test(r.msg), '11c', '맡긴 ID 쓰는데 미배정 칸 → 막힘');
call('adm_schSave', [tok, [{ row: D.Q, date: DT, value: '휴무', old: '안양1 530A' }]]);
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'Y'], ['527A', 'F3', 'Z'], ['527B', 'D1', 'Q']]), g.ver]);
rep(r.ok === false && /3명까지/.test(r.msg), '11d', '4명 → 막힘');
rep(call('adm_pmAction', [tok, PID, 'cancel', '']).ok === false, '11e', '조각이 남은 원래 일감 취소 막힘');
rep(JSON.stringify(call('adm_pmSplitGet', [tok, PID]).cells) === JSON.stringify(g.cells), '11f', '막힌 저장은 아무것도 안 바꿈');
// 12 러너가 맡긴 일감: 이미 받은 기사 회전 바꾸기 (자기 조각에 걸리지 않음)
const DT2 = '2026-11-24';
call('adm_schSave', [tok, ['X', 'Y'].map((k) => ({ row: D[k], date: DT2, value: '휴무', old: '' }))]);
const c2 = call('adm_pmCreate', [tok, { posterId: 'RUNNER', date: DT2, kind: '야간', campId: C1, route: '530A', price: 1100, mode: 'open', okLow: true }]);
r = call('adm_pmSplitSave', [tok, c2.id, pl([['530A', 'D1', 'X'], ['530A', 'D2', 'X'], ['530A', 'F3', 'Y']])]);
const r2 = call('adm_pmSplitSave', [tok, c2.id, pl([['530A', 'D1', 'X'], ['530A', 'D2', 'Y'], ['530A', 'F3', 'Y']])]);
rep(r.ok && r2.ok && r2.made === 2 && r2.canceled === 2 && kids(c2.id).length === 2, '12', '러너 일감 다시 나누기 됨 ' + JSON.stringify([r.msg, r2.msg, r2.made, r2.canceled]));
rep(pmCell('X') === '군포1 527A' && J("schCellsOf_(SCH_PM_PREFIX + '" + D.X + "', ['" + DT2 + "'])['" + DT2 + "'] || ''") === '군포1 530A(D1)', '12b', 'X 24일 품앗이 줄 「군포1 530A(D1)」');
// 13 (S703-3 검토) 나눈 원래 일감(모집 마감)에 남은 노선은 사무실이 또 맡겨 등록할 수 없음 · 처음 나누다 다 실패하면 원래대로
const DT3 = '2026-11-25';
call('adm_schSave', [tok, [{ row: D.P, date: DT3, value: '527AB', old: '' }, { row: D.X, date: DT3, value: '휴무', old: '' }, { row: D.Y, date: DT3, value: '안양1 530A', old: '' }]]);
const c3 = call('adm_pmCreate', [tok, { posterId: D.P, date: DT3, kind: '야간', campId: C1, route: '527AB', price: 1100, mode: 'open', okLow: true }]);
r = call('adm_pmSplitSave', [tok, c3.id, pl([['527A', 'D1', 'X'], ['527A', 'D2', 'X'], ['527A', 'F3', 'X']])]);
const c3b = call('adm_pmCreate', [tok, { posterId: D.P, date: DT3, kind: '야간', campId: C1, route: '527B', price: 1100, mode: 'open', okLow: true }]);
rep(r.ok && c3b.ok === false && /이미 품앗이로 맡겼/.test(c3b.msg || ''), '13', '나눈 일감의 미배정 527B 를 또 등록 → 막힘 ' + (c3b.msg || '').slice(0, 40));
// 14 (S703-3 검토) 조각을 다 빼면 원래 일감은 다시 모집 중 (노선을 쥔 채 막히지 않게) · 지원 상태(협의 등)는 그대로 돌아옴
r = call('adm_pmSplitSave', [tok, c3.id, []]);
const p3 = jobs().find((j) => j.id === c3.id);
rep(r.ok && r.canceled === 1 && p3.status === '모집 중' && !p3.split && cell('P') !== '휴무', '14', '다 빼면 원래 일감 모집 중 · 나눔 표시 지움 ' + JSON.stringify([r.canceled, p3.status, p3.split]));
console.log(R.filter(Boolean).length + ' / ' + R.length + ' 정상');
process.exit(R.every(Boolean) ? 0 : 1);
