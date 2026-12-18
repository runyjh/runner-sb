// (S786) 품앗이 협업: 확정된 한 자리를 같은 캠프 기사가 같이 뜀 → 자기 아이디 = 건수 자동 · 같은 아이디 = 건수 넣기 · 정산 「협업으로 넣기」 찾기
//  사용: node sbtest/ts786.js <runner-allinone 폴더>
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
['528A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_priceSave', [tok, C1, [pr('527', 'A', [1000, 800, 850, 1050, 900]), pr('527', 'B', [1000, 800, 850, 1050, 900]), pr('528', 'A', [1000, 800, 850, 1050, 900])]]);
call('adm_campSave', [tok, { name: '안양1캠프', rot: 'D1,D2' }]);
const C2 = call('adm_routeAll', [tok]).camps.find((x) => /안양/.test(x.name)).id;
const NM = { P: '기사P', A: '기사A', B: '기사B', C: '기사C', Z: '기사Z' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: i === 0 ? '고정' : '백업', phone: '010-4000-31' + (10 + i), schCampId: k === 'Z' ? C2 : C1, baseRoute: k === 'P' ? '527AB' : k === 'B' ? '528A' : '' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
const DT = '2026-11-23', D3 = '2026-11-24';
call('adm_schSave', [tok, [{ row: D.P, date: DT, value: '휴무', old: '' }, { row: D.P, date: D3, value: '휴무', old: '' }, { row: D.A, date: DT, value: '휴무', old: '' }, { row: D.A, date: D3, value: '휴무', old: '' }, { row: D.B, date: DT, value: '528A', old: '' }, { row: D.C, date: DT, value: '휴무', old: '' }]]);
const mkJob = (dt) => call('adm_pmCreate', [tok, { posterId: D.P, date: dt, kind: '야간', campId: C1, route: '527AB', price: 1100, mode: 'confirm', toId: D.A, okLow: true }]);
let c = mkJob(DT);
rep(c.ok, '1', '11/23 527AB P → A 바로 확정 ' + (c.msg || ''));
const J1 = c.id;
const c2 = mkJob(D3); const J2 = c2.id;
rep(c2.ok, '1b', '11/24 527AB P → A 바로 확정 ' + (c2.msg || ''));
// (S786-3) 11/25: J3 P → A 527AB · J4 B → C (노선을 527B 로 겹치게 바꿈) → C 가 J3 협업이어도 527B 는 J4 로만
const D5 = '2026-11-25';
call('adm_schSave', [tok, [D.P, D.A, D.B, D.C].map((id) => ({ row: id, date: D5, value: '휴무', old: '' }))]);
const c3 = mkJob(D5), J3 = c3.id;
const c4 = call('adm_pmCreate', [tok, { posterId: D.B, date: D5, kind: '야간', campId: C1, route: '528A', price: 1100, mode: 'confirm', toId: D.C, okLow: true }]), J4 = c4.id;
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + J4 + "'), { route: '527B' }); pmTouch_(); 1");
const OA = 100 * 1100, OC = 30 * 850 + 80 * 1100; // 11/25 몫 (J3 협업 넣기 전): A 100 × 1,100 · C 527A 30 × 850 + J4 527B 80 × 1,100
rep(c3.ok && c4.ok, '1c', '11/25 J3 P → A · J4 B → C ' + (c3.msg || '') + (c4.msg || ''));
const colOf = (id) => J("readAll_(SH.PJOB).filter(function (j) { return j.id === '" + id + "'; })[0].collab");
const view = (id) => call('adm_pmJob', [tok, id]).collab;

// 2 일감 창: 협업 칸 · 후보 = 같은 캠프 기사 (받은 · 맡긴 기사 · 다른 캠프 빼고)
let v = view(J1);
rep(v && v.ok && !v.list.length && v.cands.map((x) => x.name).join() === '기사B,기사C', '2', '후보 = 같은 캠프 B · C (A · P · 다른 캠프 Z 없음) ' + JSON.stringify(v && v.cands.map((x) => x.name)));
// 3 막히는 것
let r = call('adm_pmCollab', [tok, J1, [{ id: D.Z, sh: 0 }], v.ver]);
rep(r.ok === false && /같은 캠프/.test(r.msg), '3', '다른 캠프 기사 막힘 · ' + (r.msg || ''));
r = call('adm_pmCollab', [tok, J1, [{ id: D.A, sh: 0 }], v.ver]);
rep(r.ok === false, '3b', '받은 기사 자신 막힘 · ' + (r.msg || ''));
r = call('adm_pmCollab', [tok, J1, [{ id: D.B, sh: 0 }], 'old']);
rep(r.ok === false && /바뀌었/.test(r.msg), '3c', '버전 다르면 막힘 · ' + (r.msg || ''));
const tokB = ev("createSession_('" + D.B + "', true).token");
r = call('adm_pmCollab', [tokB, J1, [{ id: D.B, sh: 0 }], v.ver]);
rep(r.ok !== true && !colOf(J1), '3d', '기사 토큰은 못 넣음 · ' + (r.msg || ''));

// 4 정산서: 11/23 A 아이디 527A 100 · 527B 200 / B 아이디 528A 150(자기 노선) + 527B 50(협업) / C 아이디 527A 30 · 11/24 A 아이디 527A 100 · 527B 300 (C 가 같은 아이디로 같이 뜀)
const raw = [], row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
raw.push(row('adrv01', '527A', DT, 100, 1000), row('adrv01', '527B', DT, 200, 1000), row('bdrv01', '528A', DT, 150, 1000), row('bdrv01', '527B', DT, 50, 1000), row('cdrv01', '527A', DT, 30, 1000));
raw.push(row('adrv01', '527A', D3, 100, 1000), row('adrv01', '527B', D3, 300, 1000));
raw.push(row('adrv01', '527A', D5, 100, 1000), row('cdrv01', '527A', D5, 30, 1000), row('cdrv01', '527B', D5, 80, 1000));
clock('2026-11-27T10:00:00');
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
rep(im.ok, '4', '정산서 올림 ' + (im.msg || ''));
let SM = call('adm_stlMonth', [tok, '2026-11', true]);
const W = (k) => (SM.summary.warnings || []).find((w) => w.key === k);
const dv0 = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {};
const dv = (nm) => { const o = Object.assign({}, dv0(nm)); if (o.pay != null) o.pay -= nm === '기사A' ? OA : nm === '기사C' ? OC : 0; return o; }; // 11/25 몫은 빼고 봄 (9 에서 따로)
const W5 = () => { const w = W('pmCollab'); return w ? w.items.filter((t) => !/11\/25/.test(t)) : []; };
const base = { A: dv('기사A').pay, B: dv('기사B').pay, C: dv('기사C').pay };
let wc = W('pmCollab');
wc = wc && { items: wc.items.filter((t) => /11\/23/.test(t)), acts: wc.acts.filter((a) => a.pmc.jobId === J1) };
rep(wc && wc.items.length === 2 && wc.acts.every((a) => a.pmc && a.pmc.jobId === J1) && wc.items.some((t) => /기사B 50건/.test(t)) && wc.items.some((t) => /기사C 30건/.test(t)), '4b', '찾기 경고: 11/23 B 50건 · C 30건 (B 자기 노선 528A 는 안 셈) ' + JSON.stringify(wc && wc.items));
rep(dv('기사A').pay === 700 * 1100 && dv('기사B').pay === 200 * 850 && dv('기사C').pay === 30 * 850, '4c', '협업 전: A 700건 × 1,100 · B 200 × 850 · C 30 × 850 → ' + [base.A, base.B, base.C].join('/'));

// 5 「협업으로 넣기」 B · 일감 창에서 C 더하기 (자기 아이디)
r = call('adm_pmCollabAdd', [tok, J1, D.B]);
rep(r.ok && r.n === 1, '5', '찾기에서 B 협업으로 넣기 ' + JSON.stringify(r));
r = call('adm_pmCollabAdd', [tok, J1, D.B]);
rep(r.ok && r.n === 1, '5b', '두 번 눌러도 한 명 ' + JSON.stringify(r));
v = view(J1);
r = call('adm_pmCollab', [tok, J1, [{ id: D.B, sh: 0 }, { id: D.C, sh: 0 }], v.ver]);
rep(r.ok && r.n === 2, '5c', '일감 창에서 C 더함 ' + JSON.stringify(r));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W5().length, '5d', '넣은 뒤 찾기 경고 없음');
rep(dv('기사B').pay === 150 * 850 + 50 * 1100 && dv('기사C').pay === 30 * 1100 && dv('기사A').pay === base.A, '5e', '지급: B 자기 노선 150 × 850 + 협업 50 × 1,100 = ' + dv('기사B').pay + ' · C 30 × 1,100 = ' + dv('기사C').pay + ' · A 그대로 ' + dv('기사A').pay);
const pa = (W('pmAuto') || {}).items || [];
rep(pa.some((t) => /11\/23/.test(t) && /기사B/.test(t) && /50건/.test(t)) && pa.some((t) => /기사C/.test(t) && /30건/.test(t)), '5f', '품앗이 줄: B 50건 · C 30건 ' + JSON.stringify(pa));
r = call('adm_pmCollabAdd', [tok, J1, D.C]);
rep(r.ok && r.same === true && r.n === 2, '5g', '이미 있는 기사를 다시 넣으면 그대로 (기록 안 바뀜) ' + JSON.stringify(r));

// 6 같은 아이디 협업 (11/24: C 가 A 아이디로 같이 뜀) → 건수 넣기 전 보류 · 넣으면 나눔
v = view(J2);
r = call('adm_pmCollab', [tok, J2, [{ id: D.C, sh: 1 }], v.ver]);
rep(r.ok, '6', '11/24 C 같은 아이디로 넣음 ' + (r.msg || ''));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
let ws = W('pmSplit');
rep(ws && ws.items.length === 2 && ws.acts.every((a) => a.pms.cid === 'adrv01' && a.pms.list.length === 2), '6b', '「건수 넣기」 2줄 (527A 100 · 527B 300 · A + C) ' + JSON.stringify(ws && ws.items));
rep(W('pmSplitWait') && dv('기사C').pay === 30 * 1100, '6c', '넣기 전: 품앗이 줄 보류 · C 는 11/23 것만 ' + dv('기사C').pay);
const qv = (route) => { const w = W('pmSplit') || W('pmSplitDone'); let s; ((SM.summary.warnings || []).filter((x) => x.key === 'pmSplit' || x.key === 'pmSplitDone')).forEach((x) => (x.acts || []).forEach((a) => { if (a.pms.date === D3 && a.pms.route === route) s = a.pms.sig; })); return s; };
r = call0('adm_stlPmSplitQty', [tok, '2026-11', { date: D3, cid: 'adrv01', route: '527A', sig: qv('527A') }, [{ driverId: D.A, qty: '100' }, { driverId: D.C, qty: '0' }]]);
rep(r.ok, '6d', '527A: A 100 · C 0 ' + (r.msg || ''));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
r = call0('adm_stlPmSplitQty', [tok, '2026-11', { date: D3, cid: 'adrv01', route: '527B', sig: qv('527B') }, [{ driverId: D.A, qty: '180' }, { driverId: D.C, qty: '100' }]]);
rep(r.ok === false, '6e', '합계 280 ≠ 300 막힘 · ' + (r.msg || ''));
r = call0('adm_stlPmSplitQty', [tok, '2026-11', { date: D3, cid: 'adrv01', route: '527B', sig: qv('527B') }, [{ driverId: D.A, qty: '180' }, { driverId: D.C, qty: '120' }]]);
rep(r.ok, '6f', '527B: A 180 · C 120 ' + (r.msg || ''));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmSplit') && !W('pmSplitWait'), '6g', '넣은 뒤 보류 없음 (' + (SM.summary.warnings || []).map((w) => w.key).join(',') + ')');
rep(dv('기사C').pay === 30 * 1100 + 120 * 1100 && dv('기사A').pay === (300 + 280) * 1100, '6h', '지급: C 30 + 120 = 150건 × 1,100 = ' + dv('기사C').pay + ' · A 300 + 280 = 580건 × 1,100 = ' + dv('기사A').pay);
rep(dv('기사A').pay + dv('기사B').pay + dv('기사C').pay === (700 + 50 + 30) * 1100 + 150 * 850, '6i', '세 기사 합계 = 쿠팡 건수 그대로 (두 번 지급 없음) ' + (dv('기사A').pay + dv('기사B').pay + dv('기사C').pay));

// 7 빼기 · 마감 · 확정 풀림
v = view(J1);
r = call('adm_pmCollab', [tok, J1, [{ id: D.C, sh: 0 }], v.ver]);
SM = call('adm_stlMonth', [tok, '2026-11', true]);
wc = { items: W5() };
rep(r.ok && dv('기사B').pay === 200 * 850 && wc && wc.items.length === 1 && /기사B/.test(wc.items[0]), '7', 'B 를 빼면 평소 단가로 돌아가고 찾기 경고에 다시 나옴 ' + dv('기사B').pay);
// 8 (S786-2) 맡긴 기사 아이디 일감 · 다른 기사로 다시 확정 · 직접 적은 줄
const setJ = (id, f) => ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + id + "'), " + JSON.stringify(f) + "); pmTouch_(); stlBump_(); 1");
rep(colOf(J2) && JSON.parse(colOf(J2)).a === D.A, '8', '협업 기록에 받은 기사가 같이 적힘 ' + colOf(J2));
// (S786-7) 자기 아이디 협업 기사가 기사 정보에서 없어짐 → 말없이 빠지지 않고 알림
{ const c0 = colOf(J1), o = JSON.parse(c0); o.l = o.l.concat([{ id: 'GHOST1', sh: 0 }]); setJ(J1, { collab: JSON.stringify(o) });
  SM = call('adm_stlMonth', [tok, '2026-11', true]); const wd = W('pmCollabDrop');
  rep(!!wd && wd.items.some((t) => /기사 정보에서 못 찾음/.test(t)), '7f', '없어진 자기 아이디 협업 기사는 경고로 알림 ' + JSON.stringify(wd && wd.items));
  setJ(J1, { collab: c0 }); SM = call('adm_stlMonth', [tok, '2026-11', true]); rep(!W('pmCollabDrop'), '7g', '되돌리면 경고 없음'); }
setJ(J2, { useId: '주는 기사 아이디' });
v = view(J2);
r = call('adm_pmCollab', [tok, J2, [{ id: D.C, sh: 1 }, { id: D.B, sh: 1 }], v.ver]);
rep(v.shOk === false && r.ok === false && /맡긴 기사 아이디/.test(r.msg), '8b', '맡긴 기사 아이디 일감은 「같은 아이디」 막힘 · ' + (r.msg || ''));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmSplit') && !W('pmSplitDone') && !W('pmSplitWait'), '8c', '맡긴 기사 아이디로 바뀐 일감의 같은 아이디 협업은 정산에서 안 씀');
rep(!!W('pmCollabNo'), '8c2', '나눌 수 없게 된 같은 아이디 협업은 경고로 알림');
setJ(J2, { useId: '받는 기사 아이디' });
setJ(J2, { acceptedId: D.B });
v = view(J2);
rep(v && !v.list.length && v.cands.some((x) => x.name === '기사C'), '8d', '다른 기사로 다시 확정되면 예전 협업 기사는 안 따라감 ' + JSON.stringify(v && v.list));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmSplit') && !W('pmSplitDone') && !W('pmSplitWait'), '8e', '다시 확정된 일감: 예전 같은 아이디 협업 정산에서 빠짐');
setJ(J2, { acceptedId: D.A });
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(dv('기사C').pay === 30 * 1100 + 120 * 1100, '8f', '되돌리면 다시 나눔 ' + dv('기사C').pay);
ev("stlAppend_('stl_yongcha', [{ date: '" + D3 + "', who: '기사C', whoId: 'cdrv01', route: '527B', price: '1500', payer: '', payerId: '' }]); stlBump_(); 1");
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmSplit') && !W('pmSplitDone') && !W('pmSplitWait'), '8g', '그 날 · 노선에 직접 적은 품앗이 줄이 있으면 같은 아이디 협업은 안 씀 (직접 적은 줄이 이김) (' + (SM.summary.warnings || []).map((w) => w.key).join(',') + ')');
rep(!!W('pmCollabMan') && !((W('pmAuto') || {}).items || []).some((t) => /11\/24/.test(t)), '8g2', '직접 적은 줄 때문에 못 나눈 일감은 빨간 경고 + 받은 기사 자동 줄 보류 (한쪽만 지급 안 함) ' + JSON.stringify((W('pmCollabMan') || {}).items));
ev("stlAppend_('stl_yongcha', [{ date: '" + D3 + "', who: '기사A', whoId: 'adrv01', route: '527AB', price: '1100', payer: '', payerId: '' }]); stlBump_(); 1");
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(!W('pmCollabMan') && !W('pmSplit') && !W('pmSplitWait'), '8g3', '받은 기사 · 협업 기사 모두 직접 적으면 빨간 경고 없음 (직접 적은 줄대로)');
r = call('adm_pmCollabAdd', [tok, J1, D.B, D.C]);
rep(r.ok === false && /바뀌었/.test(r.msg), '8g4', '정산 화면을 연 뒤 받은 기사가 바뀌었으면 「협업으로 넣기」 막힘 · ' + (r.msg || ''));
ev("stlWriteAll_('stl_yongcha', []); stlBump_(); 1");
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(dv('기사C').pay === 30 * 1100 + 120 * 1100, '8h', '직접 적은 줄을 지우면 다시 나눔 ' + dv('기사C').pay);
// 9 (S786-3) 여러 노선 일감 협업 기사가 그 중 한 노선을 다른 확정 일감으로 받음 → 그 노선은 한 번만
wc = W('pmCollab');
rep(wc && wc.items.some((t) => /11\/25/.test(t) && /기사C 30건/.test(t)), '9', '찾기: 11/25 J3 · C 30건 (527B 80건은 J4 로 받은 것이라 안 셈) ' + JSON.stringify(wc && wc.items));
r = call('adm_pmCollabAdd', [tok, J3, D.C]);
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(r.ok && dv0('기사C').pay - dv('기사C').pay === OC && dv('기사C').pay === 30 * 1100 + 120 * 1100 + 30 * 250, '9b', 'C 11/25: 527A 30 × 1,100 (협업) + 527B 80 × 1,100 (J4 한 번만) = ' + (dv0('기사C').pay - (30 * 1100 + 120 * 1100)));
r = call('adm_pmAction', [tok, J3, 'cancel', '']);
rep(r.ok && !colOf(J3), '9c', '확정이 풀리면(취소) 협업 기록도 지워짐 → 같은 기사로 다시 확정해도 안 살아남 ' + JSON.stringify(colOf(J3)));
SM = call('adm_stlMonth', [tok, '2026-11', true]);
r = call('adm_pmAction', [tok, J2, 'cancel', '']);
SM = call('adm_stlMonth', [tok, '2026-11', true]);
rep(r.ok && !W('pmSplit') && !W('pmSplitDone') && !W('pmSplitWait'), '7b', '일감 취소 → 같은 아이디 협업도 정산에서 빠짐 (' + (SM.summary.warnings || []).map((w) => w.key).join(',') + ')');
v = view(J2);
rep(!v || (!v.ok && !v.list.length), '7c', '취소된 일감은 협업 칸이 없음 ' + JSON.stringify(v && { ok: v.ok, n: v.list.length }));
r = call('adm_pmCollab', [tok, J2, [{ id: D.C, sh: 0 }], v ? v.ver : '']);
rep(r.ok === false, '7d', '취소된 일감 저장 막힘 · ' + (r.msg || ''));
const cl = call('adm_stlClose', [tok, '2026-11', true]);
if (cl && cl.ok) { v = view(J1); r = call('adm_pmCollab', [tok, J1, [], v.ver]); rep(r.ok === false && /마감/.test(r.msg) && v.closed, '7e', '정산 마감 뒤에는 못 고침 · ' + (r.msg || '')); }
else console.log('참고 7e 마감 시험 건너뜀 (' + JSON.stringify(cl).slice(0, 120) + ')');

const bad = R.filter((x) => !x).length;
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과 (' + R.length + ')');
process.exit(bad ? 1 : 0);
