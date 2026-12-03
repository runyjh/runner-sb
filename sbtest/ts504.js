// (S504) 용차업체 하루 보장: 정산 기간(10/26~11/25) 밖 날짜의 소급 몇 건만 있는 날은 「보장 건수 미만」으로 보지 않음 — 예전: 10/20 배송 3건 → 그날도 보장 금액(264,000원)까지 채워 줌 (대표 2026-12-03 「제안대로」) · 차림은 ts431 과 같음
//  사용: node sbtest/ts504.js <runner-allinone 폴더>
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
let q0 = call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 820, 900]), pr('212', 'B', [1100, 880, 900, 890, 950]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]); if (!q0.ok) console.log('price', q0.msg);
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
const fs = require('fs');
ev("stlAppend_('stl_vendors', [{ name: '히어로용차', price: '1320', ins: 'N', status: '사용', ids: 'hero1@df, hero2@df' }]); 1");
raw.push(row('배송', 'hero1@df', '212B', dates[1], 100, 1100, 0), row('배송', 'hero2@df', '213A', dates[1], 40, 1200, 0), row('배송', 'hero1@df', '212B', dates[2], 80, 1100, 0), row('배송', 'hero2@df', '212A', dates[4], 60, 1000, 0),
  row('배송', 'hero1@df', '212B', dates[5], 250, 1100, 0), row('배송', 'hero1@df', '212B', dates[6], 150, 1100, 0), row('배송', 'hero1@df', '213A', dates[6], 60, 1200, 0));
raw.push(row('배송', 'hero1@df', '212B', '2026-10-20', 3, 1100, 0)); // 정산 기간 밖(지난 달 소급)
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]); if (!im.ok) console.log('import', im.msg);
const get = () => { const sum = call('adm_stlMonth', [tok, '2026-11', true]).summary, v = sum.drivers.find((x) => x.vendor === '히어로용차'); return { sum, v, sl: call('adm_stlSlip', [tok, '2026-11', v.id]).slip, a: sum.drivers.find((x) => x.name === '기사A'), tot: sum.total }; };
const setV = (f) => ev("stlRead_('stl_vendors').forEach(function (r) { if (r.name === '히어로용차') stlSetRow_('stl_vendors', r._row, " + JSON.stringify(f) + "); }); stlBump_(); 1");
setV({ guarQty: '200', guarAmt: '264000' });
const z1 = get(), GG = z1.sl.guar || { list: [] };
ok(GG.qty === 200 && GG.list.length === 4, '1 정산 기간 안의 200건 미만 날 4건만 보장 → ' + GG.list.map((x) => x.date.slice(5) + ' ' + x.cid + ' ' + x.qty).join(' / '));
ok(!GG.list.some((x) => x.date === '2026-10-20'), '2 정산 기간 밖 날짜(10/20 · 3건)는 보장하지 않음');
const want = 132000 + 211200 + 158400 + 184800;
ok(GG.sum === want, '3 보장 차액 합계는 기간 안의 날만 (' + GG.sum + ' = ' + want + ')');
ok(z1.v.pay > 0 && JSON.stringify(z1.sl).indexOf('2026-10-20') >= 0, '4 소급 3건 자체는 예전처럼 정산서에 들어감 (건당 금액으로)');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
