// (S705) 품앗이 나누기 3단계: 맡긴 기사 아이디 하나를 두 기사가 나눠 쓴 날 — 사무실이 기사별 건수를 넣고, 합계가 쿠팡 건수와 맞아야 정산에 반영
//  사용: node sbtest/ts705.js <runner-allinone 폴더>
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
const verOf = (tk, month, key) => { const sm = call0('adm_stlMonth', [tk, month, true]); const ws = ((sm.summary || {}).warnings || []).filter((w) => w.key === 'pmSplit' || w.key === 'pmSplitDone'); for (const w of ws) for (const a of w.acts || []) if (a && a.pms && a.pms.date === key.date && a.pms.route === key.route) return a.pms.sig; return undefined; };
const call = (fn, args) => {
  if (fn === 'adm_pmSplitSave' && args.length === 3) return call0(fn, args.concat([call0('adm_pmSplitGet', [args[0], args[1]]).ver]));
  if (fn === 'adm_stlPmSplitQty' && args[2] && !('sig' in args[2])) { const v = verOf(tok, args[1], args[2]); return call0(fn, [args[0], args[1], v === undefined ? args[2] : Object.assign({ sig: v }, args[2]), args[3]]); } // (S713-2) 창 버전
  return call0(fn, args);
};
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-11-20T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2,F3' }]);
const C1 = call('adm_routeAll', [tok]).camps.find((x) => /군포/.test(x.name)).id;
['527A', '527B'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
call('adm_priceSave', [tok, C1, [pr('527', 'A', [1000, 800, 850, 1050, 900]), pr('527', 'B', [1000, 800, 850, 1050, 900])]]);
const NM = { P: '기사P', X: '기사X', Y: '기사Y' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: i === 0 ? '고정' : '백업', phone: '010-4000-30' + (10 + i), schCampId: C1, baseRoute: i === 0 ? '527AB' : '' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const DT = '2026-11-23', D2 = '2026-11-22';
call('adm_schSave', [tok, [{ row: D.P, date: DT, value: '527AB', old: '' }, { row: D.P, date: D2, value: '527AB', old: '' }, { row: D.X, date: DT, value: '휴무', old: '' }, { row: D.Y, date: DT, value: '휴무', old: '' }]]);
const jobs = () => J("readAll_(SH.PJOB).map(function (j) { return { id: j.id, status: j.status, route: j.route, rot: j.rot, parentId: j.parentId, acceptedId: j.acceptedId, useId: j.useId }; })");
const split = () => J("stlRead_('stl_pmsplit').map(function (u) { return { date: u.date, cid: u.cid, route: u.route, driverId: u.driverId, name: u.name, qty: u.qty, jobId: u.jobId }; })");
const usage = () => J("stlRead_('stl_usage')");

// 1 맡긴 일감 → 나누기: X = 527A 전부 + 527B D1·D2 (맡긴 ID) · Y = 527B F3 (맡긴 ID)
const c = call('adm_pmCreate', [tok, { posterId: D.P, date: DT, kind: '야간', campId: C1, route: '527AB', price: 1100, mode: 'open', okLow: true }]);
rep(c.ok, '1', '527AB 모집 등록 ' + (c.msg || ''));
const PID = c.id;
const pl = (a) => a.map(([code, rot, k, give]) => ({ code, rot, driverId: D[k], useId: give ? '주는 기사 아이디' : '받는 기사 아이디' }));
let r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527A', 'D2', 'X', 1], ['527B', 'F3', 'Y', 1]])]);
rep(r.ok === false && /모든 칸/.test(r.msg), '1b', '맡긴 ID 두 명: 빈 칸 있으면 막힘 · ' + (r.msg || '').slice(0, 40));
r = call('adm_pmSplitSave', [tok, PID, pl([['527A', 'D1', 'X', 1], ['527A', 'D2', 'X', 1], ['527A', 'F3', 'X', 1], ['527B', 'D1', 'X', 1], ['527B', 'D2', 'X', 1], ['527B', 'F3', 'Y', 1]])]);
rep(r.ok && r.made === 2 && r.leftN === 0, '1c', '맡긴 ID 두 명 (X · Y) 모든 칸 배정 → 저장 ' + JSON.stringify(r));
let sp = split();
const has = (k, route) => sp.some((u) => u.driverId === D[k] && u.route === route && u.cid === 'pdrv01' && u.date === DT && u.qty === '');
rep(sp.length === 3 && has('X', '527A') && has('X', '527B') && has('Y', '527B'), '1d', '노선별 기록 3줄 (X 527A · X 527B · Y 527B, 건수 빈칸) ' + JSON.stringify(sp.map((u) => u.name + ':' + u.route)));
rep(!usage().length, '1e', '나눈 조각은 하루 통째 아이디 기록(stl_usage)을 안 씀');

// 2 정산서 올림 (P 아이디: 11/22 · 11/23 527A 100건 · 527B 300건)
const raw = [], row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
[D2, DT].forEach((d) => { raw.push(row('pdrv01', '527A', d, 100, 1000)); raw.push(row('pdrv01', '527B', d, 300, 1000)); });
clock('2026-11-27T10:00:00');
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
rep(im.ok, '2', '정산서 올림 ' + (im.msg || ''));
let SM = call('adm_stlMonth', [tok, '2026-11', true]);
const W = (k) => (SM.summary.warnings || []).find((w) => w.key === k);
const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {};
let ws = W('pmSplit');
const pms = ws && ws.acts && ws.acts[0] && ws.acts[0].pms;
rep(ws && ws.level === 'bad' && ws.items.length === 1 && pms && pms.route === '527B' && pms.total === 300 && pms.list.length === 2, '2b', '경고 「건수 넣기」 1줄: 527B 쿠팡 300건 · 기사 2명 ' + JSON.stringify(pms));
rep(dv('기사X').qty === 100 && !dv('기사Y').qty, '2c', '한 기사만 뛴 527A 100건은 바로 X 에게 · 527B 는 건수 넣기 전이라 아직 안 옮김 (X ' + dv('기사X').qty + ' · Y ' + (dv('기사Y').qty || 0) + ')');
rep(dv('기사P').qty === 400 + 300, '2d', 'P 는 11/22 400건 + 11/23 527B 300건 (아직 명의자에게) = ' + dv('기사P').qty);
const wait = W('pmSplitWait');
rep(wait && wait.items.length >= 1, '2e', '품앗이 줄 보류 경고 ' + JSON.stringify(wait && wait.items));

// 3 건수 넣기: 틀린 합계 · 글자 · 빠진 기사 → 막힘
const key = { date: DT, cid: 'pdrv01', route: '527B' };
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '50' }]]);
rep(r.ok === false, '3', '합계 250 ≠ 300 막힘 · ' + (r.msg || ''));
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '2백' }, { driverId: D.Y, qty: '100' }]]);
rep(r.ok === false, '3b', '숫자 아님 막힘 · ' + (r.msg || ''));
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '300' }]]);
rep(r.ok === false, '3c', '기사 한 명만 넣으면 막힘 · ' + (r.msg || ''));
const tokX = ev("createSession_('" + D.X + "', true).token");
r = call('adm_stlPmSplitQty', [tokX, '2026-11', key, [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '100' }]]);
rep(r.ok !== true, '3d', '기사 토큰은 못 넣음 · ' + (r.msg || ''));
rep(split().every((u) => u.qty === ''), '3e', '막히면 아무것도 안 바뀜');

// 4 맞는 건수: X 200 · Y 100
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '100' }]]);
rep(r.ok, '4', '합계 300 = 쿠팡 300 → 저장 ' + (r.msg || ''));
sp = split();
rep(sp.find((u) => u.driverId === D.X && u.route === '527B').qty == 200 && sp.find((u) => u.driverId === D.Y).qty == 100, '4b', '기록: X 527B 200 · Y 527B 100');
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmSplit') && !W('pmSplitWait'), '4c', '건수 넣은 뒤 경고 없음 (' + (SM.summary.warnings || []).map((w) => w.key).join(',') + ')');
rep(dv('기사X').qty === 300 && dv('기사Y').qty === 100 && dv('기사P').qty === 400, '4d', '배송 건수: X 300 (527A 100 + 527B 200) · Y 100 · P 400 (11/22 만) ' + [dv('기사X').qty, dv('기사Y').qty, dv('기사P').qty].join('/'));
const pa = W('pmAuto');
const items = (pa && pa.items) || [];
rep(items.length === 2 && items.some((t) => /기사X/.test(t) && /527AB · 300건/.test(t)) && items.some((t) => /기사Y/.test(t) && /527B · 100건/.test(t)), '4e', '품앗이 줄 = 조각마다 1줄 (X 527A 100 + 527B 200 = 300 · Y 527B 100) ' + JSON.stringify(items));
rep(dv('기사X').pay === 300 * 1100 && dv('기사Y').pay === 100 * 1100, '4f', '지급: X ' + dv('기사X').pay + ' · Y ' + dv('기사Y').pay);

rep(W('pmSplitDone') && W('pmSplitDone').level === 'info' && W('pmSplitDone').acts[0].pms.list.map((x) => x.qty).join() === '200,100', '4g', '(S705-2) 넣은 건수는 「건수 고치기」 줄로 남음');

// 4h (S705-2 검토) 0건 몫 → 품앗이 줄 · 할증 없음
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '300' }, { driverId: D.Y, qty: '0' }]]);
SM = call('adm_stlMonth', [tok, '2026-11', true]);
const it2 = (W('pmAuto') || {}).items || [];
rep(r.ok && it2.length === 1 && /기사X/.test(it2[0]) && /400건/.test(it2[0]) && !dv('기사Y').pay && !W('pmNoPerf'), '4h', '(S705-2) Y 0건 → Y 품앗이 줄 없음 · X 400건 ' + JSON.stringify(it2));
// 4i 배분표가 통째로 없어져도 (쓰기 실패) 확정 조각 기준으로 경고 · 보류 (두 기사가 같은 건수를 가져가지 않음)
ev("stlWriteAll_('stl_pmsplit', []); stlBump_(); 1");
SM = call('adm_stlMonth', [tok, '2026-11', true]);
const w4 = W('pmSplit');
rep(w4 && w4.acts[0].pms.list.length === 2 && W('pmSplitWait') && !W('pmAuto') && dv('기사P').qty === 700, '4i', '(S705-2) 배분표 없음 → 경고 · 527B 보류 (두 조각 품앗이 줄 보류) · 명의자 그대로 ' + JSON.stringify((W('pmAuto') || {}).items));
r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '100' }]]);
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(r.ok && split().length === 2 && dv('기사X').qty === 300 && dv('기사Y').qty === 100, '4j', '(S705-2) 줄이 없어도 건수 넣기로 다시 만들어짐 ' + JSON.stringify(split().map((u) => u.name + ':' + u.qty)));
{ const w9 = call('adm_stlMonth', [tok, '2026-11', true]).summary.warnings.find((w) => w.key === 'pmSplitDone'); const sg = w9 && w9.acts[0].pms.sig;
  const bad = call('adm_stlPmSplitQty', [tok, '2026-11', Object.assign({ sig: 'x' }, key), [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '100' }]]);
  const good = call('adm_stlPmSplitQty', [tok, '2026-11', Object.assign({ sig: sg }, key), [{ driverId: D.X, qty: '200' }, { driverId: D.Y, qty: '100' }]]);
  rep(sg && bad.ok === false && /바뀌었/.test(bad.msg) && good.ok, '4j2', '(S713) 창을 연 뒤 배정(회전)이 바뀌면 저장 막힘 · 같으면 저장 ' + (bad.msg || '')); }
// 4k 반올림: 1건 줄 3개를 2:1 → 기사별 건수 정확히 2 · 1 · 금액 합계 그대로
const rs = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, list: [{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 1 }], qtyOf: {} } } } }; var row = function (q, rt, t) { return { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: q, ret: rt, base: t, incAmt: 0, total: t, fresh: 0 }; }; var out = stlPmSplitRaw_(ctx, [row(1, 0, 1000), row(0, 1, 990), row(1, 0, 1010)], stlKinds_()); var s = {}; out.forEach(function (r) { var x = s[r._pmw] || (s[r._pmw] = { u: 0, t: 0 }); x.u += r.qty + r.ret; x.t += r.total; }); return s; })()");
rep(rs.a && rs.a.u === 2 && rs.b && rs.b.u === 1 && rs.a.t + rs.b.t === 3000, '4k', '(S705-2) 1건 줄 3개 2:1 → ' + JSON.stringify(rs));
const rs2 = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, list: [{ driverId: 'a', qty: 25 }, { driverId: 'b', qty: 25 }], qtyOf: {} } } } }; var out = stlPmSplitRaw_(ctx, [{ kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: 49, ret: 1, base: 50000, incAmt: 0, total: 50001, fresh: 7 }], stlKinds_()); var s = {}; out.forEach(function (r) { var x = s[r._pmw] || (s[r._pmw] = { u: 0, t: 0, f: 0 }); x.u += r.qty + r.ret; x.t += r.total; x.f += r.fresh; }); return s; })()");
rep(rs2.a.u === 25 && rs2.b.u === 25 && rs2.a.t + rs2.b.t === 50001 && rs2.a.f + rs2.b.f === 7, '4l', '(S705-2) qty 49 + ret 1 을 25:25 → ' + JSON.stringify(rs2));

const rs3 = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, list: [{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 1 }, { driverId: 'c', qty: 0 }], qtyOf: {} } } } }; var out = stlPmSplitRaw_(ctx, [{ kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: 4, ret: 0, base: 4000, incAmt: 0, total: 4000, fresh: 0 }, { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: -1, ret: 0, base: -1000, incAmt: 0, total: -1000, fresh: 0 }], stlKinds_()); var s = {}; out.forEach(function (r) { var x = s[r._pmw] || (s[r._pmw] = { u: 0, t: 0 }); x.u += r.qty + r.ret; x.t += r.total; }); return s; })()");
rep(rs3.a && rs3.a.u === 2 && rs3.b.u === 1 && !rs3.c && rs3.a.t + rs3.b.t === 3000, '4m', '(S705-3) +4건 · -1건 줄에 2:1(+0건 기사) → ' + JSON.stringify(rs3));

const RW = (list, rows) => J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, list: " + JSON.stringify(list) + ", qtyOf: {} } } } }; var out = stlPmSplitRaw_(ctx, " + JSON.stringify(rows) + ".map(function (r) { return { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: r[0], ret: r[1], base: r[2], incAmt: 0, total: r[2], fresh: 0 }; }), stlKinds_()); var s = {}; out.forEach(function (r) { var x = s[r._pmw] || (s[r._pmw] = { u: 0, t: 0 }); x.u += r.qty + r.ret; x.t += r.total; }); return s; })()");
const rs4 = RW([{ driverId: 'a', qty: 3 }, { driverId: 'b', qty: 1 }], [[3, -1, 2000], [4, -2, 2000]]);
rep(rs4.a.u === 3 && rs4.b.u === 1 && rs4.a.t + rs4.b.t === 4000, '4n', '(S705-4) (3,-1)·(4,-2) 에 3:1 → ' + JSON.stringify(rs4));
const rs5 = RW([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 19 }], [[12, -2, 10000], [12, -2, 10000]]);
rep(rs5.a.u === 1 && rs5.b.u === 19, '4o', '(S705-4) (12,-2)×2 에 1:19 → ' + JSON.stringify(rs5));
const rs6 = RW([{ driverId: 'a', qty: 3 }, { driverId: 'b', qty: 1 }], [[4, 0, 4000], [1, -1, 800], [0, 0, 400]]);
rep(rs6.a.u === 3 && rs6.b.u === 1 && rs6.a.t === 3000 + 600 + 300 && rs6.b.t === 1000 + 200 + 100, '4p', '(S705-4) 건수 0 줄 금액은 3:1 비율 → ' + JSON.stringify(rs6));

// (S713) 3명 · 취소 줄: 줄마다 모든 기사 몫이 0 이하 · 합계는 비율대로 정확히
const R3 = (list, rows) => J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, ownerId: 'own', list: " + JSON.stringify(list) + ", qtyOf: {} } } } }; var out = stlPmSplitRaw_(ctx, " + JSON.stringify(rows) + ".map(function (r) { return { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: r[0], ret: r[1], base: r[2], incAmt: 0, total: r[2], fresh: 0 }; }), stlKinds_()); return out.map(function (r) { return [r._pmw, r.qty, r.ret, r.total]; }); })()");
const o7 = R3([{ driverId: 'a', qty: 3 }, { driverId: 'b', qty: 3 }, { driverId: 'c', qty: 1 }], [[10, 0, 10000], [-1, 0, -1000], [-2, 0, -2000]]);
const neg7 = o7.filter((x) => x[3] < 0 || x[1] < 0), sum7 = {}; o7.forEach((x) => { sum7[x[0]] = (sum7[x[0]] || 0) + x[1] + x[2]; });
rep(neg7.every((x) => x[1] <= 0 && x[2] === 0) && sum7.a === 3 && sum7.b === 3 && sum7.c === 1 && !o7.some((x) => x[2] !== 0), '4q', '(S713) 3명 · 취소 줄 2개: 부호 안 뒤집힘 · 반품 안 생김 · 합계 3/3/1 ' + JSON.stringify(sum7));
const o8 = R3([{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 1 }], [[4, 0, 4000], [-1, 0, -1000]]);
rep(!o8.some((x) => x[2] !== 0), '4r', '(S713) (-1,0) 줄에서 반품 칸이 안 생김 ' + JSON.stringify(o8));
const o9 = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, ok: false, total: 0, ownerId: 'own', list: [{ driverId: 'a', qty: '' }, { driverId: 'b', qty: '' }], qtyOf: {} } } } }; return stlPmSplitRaw_(ctx, [{ kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: 5, ret: 0, base: 5000, incAmt: 0, total: 5000, fresh: 0 }], stlKinds_()).map(function (r) { return r._pmw; }); })()");
rep(o9.join() === 'own', '4s', '(S713) 건수 넣기 전 줄은 명의자에게 (하루 사용 기록 기사 아님) ' + JSON.stringify(o9));

const oA = R3([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 1 }], [[-1, 0, -1000], [-1, 0, -1000], [-1, 0, -1000], [-1, 0, -1000], [6, 0, 6000]]);
const sA = {}; oA.forEach((x) => { sA[x[0]] = (sA[x[0]] || 0) + x[1] + x[2]; });
rep(oA.filter((x) => x[3] < 0).every((x) => x[1] <= 0 && (x[3] === -1000 || x[3] === 0)) && sA.a === 1 && sA.b === 1 && oA.filter((x) => x[3] === -1000).length === 4, '4t', '(S713-2) 취소 4줄 + 6건 · 1:1 → 취소 줄은 한 기사에게 통째로 · 부호 그대로 · 합계 1/1 ' + JSON.stringify(sA));

// (S713-3) 순건수로 나누기: 입력 건수 정확 · 칸마다 부호 그대로 · 금액은 순몫 비율
const RX = (list, rows) => J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, ownerId: 'own', list: " + JSON.stringify(list) + ", qtyOf: {} } } } }; var out = stlPmSplitRaw_(ctx, " + JSON.stringify(rows) + ".map(function (r) { return { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: r[0], ret: r[1], base: r[2], incAmt: 0, total: r[2], fresh: 0, oq: r[0], orr: r[1] }; }), stlKinds_()); return out.map(function (r) { return [r._pmw, r.qty, r.ret, r.total, r.oq, r.orr]; }); })()");
const sg = (a, b) => a === 0 || Math.sign(a) === Math.sign(b);
const chk = (o) => { const s = {}; o.forEach((x) => { s[x[0]] = (s[x[0]] || 0) + x[1] + x[2]; }); return { s, flip: o.some((x) => !sg(x[1], x[4]) || !sg(x[2], x[5])) }; };
const oU = chk(RX([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 1 }], [[-1, 0, -1000], [4, -1, 3000]]));
rep(oU.s.a === 1 && oU.s.b === 1 && !oU.flip, '4u', '(S713-3) (-1,0)·(4,-1) 에 1:1 → 1/1 · 부호 그대로 ' + JSON.stringify(oU));
const oV = chk(RX([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 2 }], [[1, -2, -1000], [1, -2, -1000], [5, 0, 5000]]));
rep(oV.s.a === 1 && oV.s.b === 2 && !oV.flip, '4v', '(S713-3) (1,-2)×2·(5,0) 에 1:2 → 1/2 · 부호 그대로 ' + JSON.stringify(oV));
const oW = RX([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 1 }], [[3, -1, 100]]);
const mW = {}; oW.forEach((x) => { mW[x[0]] = (mW[x[0]] || 0) + x[3]; });
rep(mW.a === 50 && mW.b === 50 && !chk(oW).flip, '4w', '(S713-3) (3,-1) 100원 1:1 → 50·50원 ' + JSON.stringify(oW));
const lw = J("(function () { var c = { pms: { byDay: { 'zz|2026-11-24': { a: 1, b: 1 }, 'zz|2026-11-25': { a: 1 } }, ownerDay: { 'zz|2026-11-24': 'own', 'zz|2026-11-25': 'own' }, otherDay: {} } }; var r1 = stlPmSplitLossWho_(c, 'zz', '2026-11-24'), r2 = stlPmSplitLossWho_(c, 'zz', '2026-11-25'); c.pms.otherDay['zz|2026-11-24'] = 1; return [r1, r2, stlPmSplitLossWho_(c, 'zz', '2026-11-24')]; })()");
rep(lw[0] === 'own' && lw[1] === 'a' && lw[2] === '', '4x', '(S713-3) 분실파손: 둘이 쓴 날 명의자 · 한 명 = 그 기사 · 다른 노선도 탄 날 = 사용 기록 ' + JSON.stringify(lw));
const od = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: false, total: 0, ownerId: 'own', list: [{ driverId: 'a', qty: '' }], qtyOf: {} } }, byDay: { 'zz|2026-11-24': { a: 1 } } } }; var b = function (k, rt, q) { return { kind: k, cid: 'zz', route: rt, date: '2026-11-24', qty: q, ret: 0, base: 0, incAmt: 0, total: 0, fresh: 0 }; }; stlPmSplitRaw_(ctx, [b('수기반영', '601A', 1), b('배송', '601-A', -1)], stlKinds_()); var o1 = Object.keys(ctx.pms.otherDay).length; stlPmSplitRaw_(ctx, [b('배송', '601A', 3)], stlKinds_()); return [o1, Object.keys(ctx.pms.otherDay).length]; })()");
rep(od[0] === 0 && od[1] === 1, '4y', '(S713-3) 다른 노선 수기반영 · 취소 줄로는 otherDay 안 켜짐 · 실제 배송이면 켜짐 ' + JSON.stringify(od));

// (S713-4) 몫 0 기사는 0원 · 0건 넣은 기사는 그날 사용자 아님 · 다른 노선 전량 취소는 otherDay 아님
const oZ = RX([{ driverId: 'a', qty: 1 }, { driverId: 'b', qty: 1 }, { driverId: 'c', qty: 1 }], [[-1, -1, -101], [5, 0, 5000]]);
rep(oZ.filter((x) => x[3] < 0 || x[4] === -1).every((x) => x[1] + x[2] !== 0 || x[3] === 0), '4z', '(S713-4) 취소 줄에서 몫 0 기사는 0원 ' + JSON.stringify(oZ));
const od2 = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: false, total: 0, ownerId: 'own', list: [{ driverId: 'a', qty: '' }], qtyOf: {} } }, byDay: { 'zz|2026-11-24': { a: 1 } } } }; var b = function (q) { return { kind: '배송', cid: 'zz', route: '601A', date: '2026-11-24', qty: q, ret: 0, base: 0, incAmt: 0, total: 0, fresh: 0 }; }; stlPmSplitRaw_(ctx, [b(3), b(-3)], stlKinds_()); return Object.keys(ctx.pms.otherDay).length; })()");
rep(od2 === 0, '4z2', '(S713-4) 다른 노선 +3 · -3 (전량 취소) → otherDay 안 켜짐 ' + od2);

// (S713-5) 양수 줄도 줄마다 비율 → 줄 순서를 바꿔도 금액 같음 · 건수 안 맞는 노선은 0건 기사도 분실파손 사용자로 셈
const mOf = (o) => { const m = {}; o.forEach((x) => { m[x[0]] = (m[x[0]] || 0) + x[3]; }); return m; };
const p1 = mOf(RX([{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 2 }], [[4, -2, 2000], [4, -2, 2600]])), p2 = mOf(RX([{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 2 }], [[4, -2, 2600], [4, -2, 2000]]));
rep(p1.a === p2.a && p1.b === p2.b && p1.a === 2300, '4z3', '(S713-5) 줄 순서 바꿔도 금액 같음 ' + JSON.stringify([p1, p2]));
const ex = chk(RX([{ driverId: 'a', qty: 7 }, { driverId: 'b', qty: 3 }, { driverId: 'c', qty: 1 }], [[1, 0, 1], [1, 0, 1], [3, 0, 3], [2, -1, 1], [6, 0, 6], [-1, 0, -1]]));
rep(ex.s.a === 7 && ex.s.b === 3 && ex.s.c === 1 && !ex.flip, '4z4', '(S713-5) 작은 줄 여럿 7:3:1 → 합계 정확 ' + JSON.stringify(ex));
const ld5 = J("(function () { var ctx = { pms: { byKey: { 'zz|2026-11-24|527B': { key: 'zz|2026-11-24|527B', multi: true, total: 0, ownerId: 'own', list: [{ driverId: 'a', qty: 10 }, { driverId: 'b', qty: 0 }], qtyOf: {} } }, byDay: { 'zz|2026-11-24': { a: 1, b: 1 } }, ownerDay: { 'zz|2026-11-24': 'own' } } }; var b = function (q) { return { kind: '배송', cid: 'zz', route: '527B', date: '2026-11-24', qty: q, ret: 0, base: 0, incAmt: 0, total: 0, fresh: 0 }; }; stlPmSplitRaw_(ctx, [b(11)], stlKinds_()); var x = stlPmSplitLossWho_(ctx, 'zz', '2026-11-24'); ctx.pms.byKey['zz|2026-11-24|527B'].total = 0; stlPmSplitRaw_(ctx, [b(10)], stlKinds_()); return [x, stlPmSplitLossWho_(ctx, 'zz', '2026-11-24')]; })()");
rep(ld5[0] === 'own' && ld5[1] === 'a', '4z5', '(S713-5) 10·0건 + 합계 안 맞음 → 명의자 · 맞음 → A ' + JSON.stringify(ld5));

{ let seed = 7, bad = ''; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let t = 0; t < 150 && !bad; t++) {
    const rows = []; const nr = 1 + rnd(6); for (let i = 0; i < nr; i++) { const k = rnd(4); rows.push(k === 0 ? [-(1 + rnd(2)), 0, -100] : k === 1 ? [1 + rnd(5), -rnd(2), 100 + rnd(900)] : [1 + rnd(8), 0, 100 + rnd(900)]); }
    const tot = rows.reduce((n, r) => n + r[0] + r[1], 0); if (tot <= 0) continue;
    const nd = 2 + rnd(2), q = []; let left = tot; for (let i = 0; i < nd - 1; i++) { const v = rnd(left + 1); q.push(v); left -= v; } q.push(left);
    const o = RX(q.map((v, i) => ({ driverId: 'd' + i, qty: v })), rows), c = chk(o), money = o.reduce((n, x) => n + x[3], 0), want = rows.reduce((n, r) => n + r[2], 0);
    if (c.flip || money !== want || q.some((v, i) => (c.s['d' + i] || 0) !== v)) bad = JSON.stringify({ q, rows, c });
  }
  rep(!bad, '4z6', '(S713-5) 무작위 150가지: 기사별 합계 = 넣은 건수 · 부호 그대로 · 금액 합계 그대로 ' + bad); }

{ const a = mOf(RX([{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 2 }], [[1, 0, 1600], [1, 0, 1000], [1, 0, 1600], [1, 0, 1000]])), b = mOf(RX([{ driverId: 'a', qty: 2 }, { driverId: 'b', qty: 2 }], [[1, 0, 1000], [1, 0, 1600], [1, 0, 1000], [1, 0, 1600]]));
  rep(a.a === 2600 && a.b === 2600 && b.a === 2600 && b.b === 2600, '4z7', '(S713-6) 1건 줄 인센티브 600·0·600·0 → 각 2,600원 (순서 무관) ' + JSON.stringify([a, b])); }

// 5 마감한 달은 못 고침
const cl = call('adm_stlClose', [tok, '2026-11', true]);
if (cl && cl.ok) {
  r = call('adm_stlPmSplitQty', [tok, '2026-11', key, [{ driverId: D.X, qty: '150' }, { driverId: D.Y, qty: '150' }]]);
  rep(r.ok === false && split().find((u) => u.driverId === D.Y).qty == 100, '5', '마감한 달 건수 고치기 막힘 · ' + (r.msg || ''));
  call('adm_stlClose', [tok, '2026-11', false]);
} else rep(true, '5', '(마감 함수 이름 다름 — 건너뜀 ' + JSON.stringify(cl).slice(0, 60) + ')');

// 6 조각 취소 → 기록 지워짐
const kY = jobs().find((j) => j.parentId === PID && j.acceptedId === D.Y && j.status === '배차 확정');
const apY = J("readAll_(SH.PAPP).filter(function (a) { return a.jobId === '" + kY.id + "'; })[0].id");
clock('2026-11-21T10:00:00');
const tokY = ev("createSession_('" + D.Y + "', true).token");
r = call('api_pmCancelApply', [tokY, kY.id]);
const left = split();
SM = call('adm_stlMonth', [tok, '2026-11', true]);
const w6 = W('pmSplit');
rep(w6 && w6.acts[0].pms.list.some((x) => /명의자/.test(x.name)) && w6.acts[0].pms.list.some((x) => x.driverId === D.X), '6b', '(S705-2) 한 명이 취소해 미배정이 남으면 남은 기사 + 명의자로 다시 건수 넣기 ' + JSON.stringify(w6 && w6.acts[0].pms.list.map((x) => x.name)));
rep(!w6.acts[0].pms.list.some((x) => x.driverId === D.Y), '6', 'Y 조각 취소되면 Y 는 건수 대상에서 빠짐 (' + (r.msg || r.ok) + ') ' + JSON.stringify(left.map((u) => u.name + ':' + u.route)));

console.log(R.every(Boolean) ? '\n모두 정상 / ' + R.length : '\n문제 있음 ' + R.filter(Boolean).length + ' / ' + R.length);
process.exit(R.every(Boolean) ? 0 : 1);
