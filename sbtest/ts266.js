// (S266) 퇴사 보류 기간의 마이너스는 그 달에 받지 않고 보류금 반환 달로 넘겨 한 번에 정산
//  사용: node sbtest/ts266.js <runner-allinone 폴더>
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
KDate.__setClock(() => Date.parse('2026-11-20T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
let r0 = call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 820, 900]), pr('212', 'B', [1100, 880, 900, 890, 950]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]); if (!r0.ok) console.log('price', r0.msg);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const W = (id, f) => ev("writeFields_(SH.DRIVERS, driverById_('" + id + "')._row, " + JSON.stringify(f) + "); forgetDriver_(driverById_('" + id + "')); 1");
W(D.A, { subId1: 'asub01' });
S.props.STL_IDS_V2 = '1';
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], loss = [];
const row = (kind, cid, route, d, qty, price, inc, fresh) => [kind, cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, inc, qty * price, qty * inc, qty * (price + inc), fresh || 0];
dates.forEach((d, i) => {
  if (i % 7 !== 0) raw.push(row('배송', i % 5 === 0 ? 'asub01' : 'adrv01', '212A', d, 150 + i, 1000, 50));
  if (i % 3 === 0) raw.push(row('배송', 'bdrv01', '212B', d, 120, 1100, 0));
  if (i % 7 !== 3) raw.push(row('배송', 'cdrv01', '213A', d, 170, 1200, 30));
  if (i % 10 === 0) raw.push(['재사용포장재 회수 인센티브', 'adrv01', '', d, '군포1캠프', '', '', 0, 0, 0, 0, 0, 0, 0, 12345]);
  if (i === 5) raw.push(row('미계약 라우트', 'bdrv01', '299Z', d, 30, 1000, 0));
  if (i === 6) raw.push(['시설 및 장비 사용료', 'RUNNERVENDOR', '', d, '', '', '', 0, 0, 0, 0, -50000, 0, -50000, 0]);
});
loss.push([dates[3], '군포1캠프', 'cdrv01', '분실', '상품', 1, 23000, '러너', 'W1', '물건']);

let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
W(D.A, { workStatus: '퇴사', leaveDate: '2026-10-20' }); W(D.C, { workStatus: '퇴사', leaveDate: '2026-10-20' });
ev("stlAppend_('stl_leave', [{ name: '기사A', acct: 'adrv01', month: '2026-10', amt: '100000', memo: '' }, { name: '기사C', acct: 'cdrv01', month: '2026-10', amt: '', memo: '' }]); stlAppend_('stl_close', [{ month: '2026-10', at: '2026-11-15 10:00:00', admin: '대표' }]); 1");
const mk = (from, to, f) => { const o = []; for (let t = Date.parse(from + 'T00:00:00Z'); t <= Date.parse(to + 'T00:00:00Z'); t += 864e5) { const d = new Date(t).toISOString().slice(0, 10); f(d).forEach((x) => o.push(x)); } return o; };
let MON = '2026-11';
const drv = (s, nm) => ((s && s.drivers) || []).find((x) => x.name === nm);
const slipOf = (s, nm) => { const d = drv(s, nm); return d ? call('adm_stlSlip', [tok, MON, d.id]).slip : null; };
const line = (sl, nm) => ((sl && sl.lines) || []).find((l) => l.name === nm);
const month = (m, rawM, lossM) => { MON = m; const im = call('adm_stlImport', [tok, { month: m, round: 1, file: m + '.xlsx', raw: rawM, loss: lossM || [] }]); if (!im.ok) console.log('import ' + m, im.msg); return call('adm_stlMonth', [tok, m, true]).summary; };
const lossRow = (d, cid, amt, w) => [d, '군포1캠프', cid, '분실', '상품', 1, amt, '러너', w, '물건'];
// 11월 (잡아 두는 달): 기사C 분실파손 9,800 · 기사A 20,000 만 있음 (배송 없음)
let s = month('2026-11', mk('2026-10-26', '2026-11-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0)]), [lossRow('2026-10-15', 'cdrv01', 9800, 'W9'), lossRow('2026-10-16', 'adrv01', 20000, 'W7')]);
let dC = drv(s, '기사C'), slC = slipOf(s, '기사C'); const add = line(slC, '보류금에서 차감 예정'), lossL = line(slC, '분실파손 부담');
const carryC = add ? add.amt : 0;
ok(dC && dC.net === 0 && add && add.side === '지급' && lossL && add.amt === lossL.amt && add.amt > 0, '1 잡아 두는 달: 마이너스만큼 「보류금에서 차감 예정」 → 실입금 0 (분실파손 ' + (lossL ? lossL.amt : '?') + ' · 넘김 ' + carryC + ')');
ok(dC && dC.invoice === 0 && dC.depAdd === carryC, '2 세금계산서 금액에는 영향 없음 (입금에만 더함)');
const pl = call('adm_stlPayList', [tok, '2026-11']);
const plL = pl.list || pl.rows || [];
ok(pl.ok && plL.some((x) => x.name === '기사B') && !plL.some((x) => x.name === '기사C' || x.name === '기사A'), '3 입금 목록에 안 뜸 (다른 기사는 그대로 ' + plL.length + '명)' + (pl.ok ? '' : ' ' + pl.msg));
const wc = (s.warnings || []).find((w) => w.key === 'leaveCarry'), wmn = (s.warnings || []).find((w) => w.key === 'minus');
ok(wc && /기사C/.test(JSON.stringify(wc.items)) && /기사A/.test(JSON.stringify(wc.items)) && (!wmn || !/기사C|기사A/.test(JSON.stringify(wmn.items))), '4 경고: 「반환 달로 넘김」에 두 기사 · 실입금 마이너스에는 안 뜸');
ok(s.leaveCarry && Object.keys(s.leaveCarry).length === 2, '5 넘긴 금액이 그 달 기록에 남음 ' + JSON.stringify(s.leaveCarry));
// 11월을 마감하지 않고 12월을 보면: 넘어올 금액을 몰라 경고
const raw12 = mk('2026-11-26', '2026-12-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0)]);
let s12 = month('2026-12', raw12, [lossRow('2026-11-05', 'cdrv01', 5000, 'W6')]);
const wo = (s12.warnings || []).find((w) => w.key === 'leaveOpen');
ok(wo && /기사C/.test(JSON.stringify(wo.items)) && /11월 미마감/.test(JSON.stringify(wo.items)) && !line(slipOf(s12, '기사C'), '보류 기간 공제 (이월)'), '6 앞 달 미마감: 「앞 달부터 마감」 경고 · 이월 공제는 아직 없음');
// 11월 마감 뒤 12월 (반환 달): 보류금 100,000 − 넘어온 것 − 12월 분실파손 → 한 번에
const cl = call('adm_stlClose', [tok, '2026-11', true]); ok(cl.ok, '7 11월 마감' + (cl.ok ? '' : ' ' + cl.msg));
MON = '2026-12'; s12 = call('adm_stlMonth', [tok, '2026-12', true]).summary;
dC = drv(s12, '기사C'); slC = slipOf(s12, '기사C');
const ret = line(slC, '보류금 반환'), ded = line(slC, '보류 기간 공제 (이월)'), l12 = line(slC, '분실파손 부담');
ok(ret && ret.amt === 100000 && ded && ded.side === '차감' && ded.amt === carryC && /11월/.test(ded.memo || ''), '8 반환 달: 보류금 반환 100,000 · 「보류 기간 공제 (이월)」 ' + (ded ? ded.amt : '없음') + ' (' + (ded ? ded.memo : '') + ')');
ok(dC && l12 && dC.net === 100000 - carryC - l12.amt, '9 실입금 = 100,000 − 넘어온 ' + carryC + ' − 12월 분실파손 ' + (l12 ? l12.amt : '?') + ' = ' + (dC ? dC.net : '?'));
const dA = drv(s12, '기사A'), slA = slipOf(s12, '기사A'), dedA = line(slA, '보류 기간 공제 (이월)');
ok(dA && dedA && dA.net === 100000 - dedA.amt && !(s12.warnings || []).some((w) => w.key === 'leaveOpen'), '10 기사A 도 한 번에 정산 (' + (dA ? dA.net : '?') + ') · 미마감 경고 사라짐');
const cl12 = call('adm_stlClose', [tok, '2026-12', true]); ok(cl12.ok, '11 12월 마감' + (cl12.ok ? '' : ' ' + cl12.msg));
// 그다음 달: 넘어온 것을 다시 빼지 않음
const s01 = month('2027-01', mk('2026-12-26', '2027-01-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0)]), [lossRow('2026-12-01', 'cdrv01', 3000, 'W5')]);
const sl01 = slipOf(s01, '기사C');
ok(!line(sl01, '보류 기간 공제 (이월)') && !line(sl01, '보류금에서 차감 예정') && !line(sl01, '보류금 반환') && drv(s01, '기사C').net < 0, '12 반환 뒤: 이월 공제 · 넘김 없음 (그 뒤 마이너스는 그대로 경고)');
// 보류 중이 아닌 기사의 마이너스는 넘기지 않음
ok(!line(slipOf(s01, '기사B'), '보류금에서 차감 예정'), '13 퇴사 보류와 상관없는 기사는 그대로');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
