// (S804-2) 품앗이 미수행: 러너가 정한 건당 금액 (정산) · 품앗이 노선 이슈 (기록 · 미수행 표시) · 마감보고 품앗이 노선
//  사용: node sbtest/ts791.js <runner-allinone 폴더>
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
clock('2026-11-10T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 1050, 900]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
const R = []; const rep = (good, id, m) => { R.push(good); console.log((good ? '정상 ' : '문제 ') + id + ' ' + m); };
call('adm_pmCfg', [tok, { price: 1100, urgOn: true, urgCut: '7:00', urgAdd: 300, urgBy: '맡긴 쪽' }]);
call('adm_schSave', [tok, [{ row: D.C, date: '2026-11-23', value: '213A', old: '' }, { row: D.B, date: '2026-11-23', value: '휴무', old: '' }, { row: D.A, date: '2026-11-23', value: '212A', old: '' }]]);
clock('2026-11-22T21:00:00');
const o1 = call('adm_pmCreate', [tok, { kind: '야간', campId: C1, price: 1100, pay: '러너 정산서', useId: '받는 기사 아이디', mode: 'confirm', toId: D.B, okLow: true, posterId: D.C, date: '2026-11-23', route: '213A' }]);
const JID = o1.id;
const jobSt = () => J("readAll_(SH.PJOB).filter(function (j) { return j.id === '" + JID + "'; }).map(function (j) { return { status: j.status, acc: j.acceptedId, urg: j.urg, nopay: j.nopay }; })[0]");
rep(o1.ok && jobSt().status === '배차 확정' && jobSt().acc === D.B && +jobSt().urg === 300, '0', '기사C 213A 11/23 → 기사B 확정 · 당일 +300 ' + JSON.stringify(jobSt()) + (o1.msg || ''));
// 정산서: 11/23 기사B 아이디로 213A 170건 (평소 980)
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
dates.forEach((d) => { raw.push(row('adrv01', '212A', d, 150, 1000)); if (d === '2026-11-23') { raw.push(row('bdrv01', '213A', d, 100, 1000)); raw.push(row('bdrv01', '213A', d, 100, 1400)); } else raw.push(row('cdrv01', '213A', d, 170, 1200)); });
clock('2026-11-27T10:00:00');
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
if (!im.ok) console.log('  import', im.msg);
const month = () => { const SM = call('adm_stlMonth', [tok, '2026-11', true]); const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {}; const w = (k) => (SM.summary.warnings || []).find((x) => x.key === k); return { B: dv('기사B').yongPay || 0, C: dv('기사C').depDed || 0, w }; };
let m = month();
// (S810) 단가가 섞인 날: 건마다 max(평소, 정한 건당) — 100건 1,000 + 100건 1,400, 정한 1,200 → 100×200 = 20,000 추가
let r = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 1200, p: 0 }]);
m = month();
rep(r.ok && m.B === 200 * 220, '1', '두 줄로 나뉜 날 건별 바닥: 추가 ' + m.B + ' (200×220) ' + (r.msg || ''));
r = call('adm_pmNopaySet', [tok, JID, { act: 'set', d: 1200, p: '' }]);
m = month();
rep(r.ok && m.B === 200 * 220, '2', '공제 원래대로도 같은 지급: 추가 ' + m.B);
// 받은 기사가 바뀐 뒤 예전 창
r = call('adm_pmNopaySet', [tok, JID, { doer: 'OTHER', act: 'set', d: 1200, p: 0 }]);
rep(!r.ok && /바뀌었/.test(r.msg || ''), '3', '받은 기사 다르면 막힘 ' + (r.msg || ''));
r = call('adm_pmNopaySet', [tok, JID, { doer: D.B, act: 'set', d: 1300, p: 0 }]);
rep(r.ok, '4', '받은 기사 같으면 저장 ' + (r.msg || ''));
// 확정 기사 칸이 빠진 미정 값 → 보류
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + JID + "'), { nopay: JSON.stringify({ st: '미정' }) }); pmTouch_(); 1");
m = month();
rep(m.B === 0 && m.C === 0 && m.w('pmNopayWait'), '5', 'a 빠진 미정 → 보류 ' + JSON.stringify({ B: m.B, C: m.C }));
ev("writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + JID + "'), { nopay: JSON.stringify({ a: 'OTHER', st: '정함', d: 0, p: 0 }) }); pmTouch_(); 1");
m = month();
rep(m.B > 0 && !m.w('pmNopayWait'), '6', '다른 확정 기사 값은 그대로 무시 ' + m.B);
const bad2 = R.filter((x) => !x).length;
console.log(bad2 ? '실패 ' + bad2 : '모두 정상 ' + R.length);
process.exit(bad2 ? 1 : 0);
