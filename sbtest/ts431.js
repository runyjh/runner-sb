// (S431) 용차업체 하루 보장: 아이디 하나가 하루에 보장 건수 미만이면 그날 지급액을 보장 금액으로 (차액 러너 부담) · 사용: node sbtest/ts431.js <runner-allinone 폴더>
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
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]); if (!im.ok) console.log('import', im.msg);
const get = () => { const sum = call('adm_stlMonth', [tok, '2026-11', true]).summary, v = sum.drivers.find((x) => x.vendor === '히어로용차'); return { sum, v, sl: call('adm_stlSlip', [tok, '2026-11', v.id]).slip, a: sum.drivers.find((x) => x.name === '기사A'), tot: sum.total }; };
const setV = (f) => ev("stlRead_('stl_vendors').forEach(function (r) { if (r.name === '히어로용차') stlSetRow_('stl_vendors', r._row, " + JSON.stringify(f) + "); }); stlBump_(); 1");
const z0 = get();
ok(!z0.sl.guar && !z0.sl.lines.some((l) => l.method === '용차보장'), '1 보장 건수를 안 적으면 예전 그대로');
setV({ guarQty: '200', guarAmt: '264000' });
const z1 = get(), GG = z1.sl.guar || { list: [] }, gl = (d, c) => GG.list.find((x) => x.date === d && x.cid === c) || {};
ok(GG.qty === 200 && GG.amt === 264000 && GG.list.length === 4, '2 200건 미만인 날 · 아이디 4건만 보장 (250건 날 · 한 아이디 150+60=210건 날은 아님) → ' + GG.list.map((x) => x.date.slice(5) + ' ' + x.cid + ' ' + x.qty).join(' / '));
ok(gl(dates[1], 'hero1').add === 264000 - 132000 && gl(dates[1], 'hero2').add === 264000 - 52800 && gl(dates[2], 'hero1').add === 264000 - 105600 && gl(dates[4], 'hero2').add === 264000 - 79200, '3 차액 = 보장 금액 − 건당으로 친 금액 (같은 날 두 아이디는 각각)');
const want = 132000 + 211200 + 158400 + 184800, L1 = z1.sl.lines.find((l) => l.method === '용차보장') || {};
ok(GG.sum === want && L1.amt === want && L1.side === '지급' && /200건 미만/.test(L1.name), '4 정산서에 「하루 보장 차액 (200건 미만)」 지급 줄 ' + want);
ok(z1.v.pay === z0.v.pay + want && z1.v.net === z0.v.net + want, '5 업체 지급 · 실입금이 딱 그만큼 늘어남 (' + z0.v.pay + ' → ' + z1.v.pay + ')');
ok(z1.a.net === z0.a.net && z1.a.pay === z0.a.pay && z1.sum.drivers.filter((x) => !x.vendor).every((x) => (z0.sum.drivers.find((y) => y.id === x.id) || {}).net === x.net), '6 기사 정산은 그대로 (기사에게 청구 안 함 · 러너 부담)');
// 보장 금액을 비우면 보장 건수 × 지급 단가
setV({ guarQty: '100', guarAmt: '' });
const z2 = get(), G2 = z2.sl.guar || { list: [] };
ok(G2.amt === 132000 && G2.list.map((x) => x.cid + x.qty).sort().join() === 'hero140,hero180,hero260'.split(',').sort().join() === false || (G2.amt === 132000 && G2.list.length === 3 && !G2.list.some((x) => x.qty === 100)), '7 보장 금액을 비우면 100건 × 1,320 = 132,000 · 딱 100건인 날은 보장 아님 → ' + G2.list.map((x) => x.cid + ' ' + x.qty + ' +' + x.add).join(' / '));
// 손으로 넣은 업체 실지급액이 있는 날은 건너뜀
setV({ guarQty: '200', guarAmt: '264000' });
ev("stlAppend_('stl_yongcha', [{ date: '" + dates[2] + "', who: '히어로용차', route: '212B', mode: '금액', price: '', vendorPay: '300000', payer: '', memo: '일당' }]); stlBump_(); 1");
const z3 = get(), G3 = z3.sl.guar || { list: [] }, m3 = G3.list.find((x) => x.date === dates[2]) || {};
ok(m3.manual === true && m3.add === 0 && G3.sum === want - 158400, '8 그 날짜에 업체 실지급액을 손으로 적었으면 자동 보장은 건너뜀 (' + G3.sum + ')');
// 화면
const A = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
const a0 = A.indexOf('    const vendGuar = (() => {'), a1 = A.indexOf('    })();', a0) + 9;
const h = new Function('d', 's', 'esc', 'wn', 'mdTxt', A.slice(a0, a1) + '\nreturn vendGuar;')({ vendor: 'x' }, z3.sl, (x) => String(x), (n) => Math.round(n).toLocaleString('en-US'), (x) => x.slice(5));
ok(/③-3 하루 보장 \(200건 미만 → 264,000원/.test(h) && /\+132,000/.test(h) && /용차 내역에 손으로 넣음/.test(h) && /합계 · 3일/.test(h), '9 화면: 보장 적용일 표 (손으로 넣은 날은 표시만)');
ok(/vendCmp \+ vendGuar \+/.test(A) && /\['guarQty', '하루 보장 건수/.test(fs.readFileSync(path.join(SRC, 'Settle.gs'), 'utf8')), '10 용차업체 설정에 「하루 보장 건수」·「보장 금액」 칸');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
