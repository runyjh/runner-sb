// S908: (대표 12-18 「좋아 바꿔」) 손익표 · 자금배분 · 세금 일정의 산재 · 고용보험 = 기사별 정산서에서 계산한 공단 신고액 합계 (예전: 기사 매입 전체 × 요율 — 보험 제외 기사까지 넣어 크게 나옴)
//  기사 정산서 · 지급액은 그대로 · 합계가 없는 예전 마감 달은 예전 셈 그대로
//  사용: node sbtest/ts908.js <runner-allinone 폴더>
const fs = require('fs');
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
const mk = (from, to, f) => { const o = []; for (let t = Date.parse(from + 'T00:00:00Z'); t <= Date.parse(to + 'T00:00:00Z'); t += 864e5) { const d = new Date(t).toISOString().slice(0, 10); f(d).forEach((x) => o.push(x)); } return o; };
let MON = '2026-11';
const drv = (s, nm) => ((s && s.drivers) || []).find((x) => x.name === nm);
const slipOf = (s, nm) => { const d = drv(s, nm); return d ? call('adm_stlSlip', [tok, MON, d.id]).slip : null; };
const line = (sl, nm) => ((sl && sl.lines) || []).find((l) => l.name === nm);
const month = (m, rawM, lossM) => { MON = m; const im = call('adm_stlImport', [tok, { month: m, round: 1, file: m + '.xlsx', raw: rawM, loss: lossM || [] }]); if (!im.ok) console.log('import ' + m, im.msg); const r = call('adm_stlMonth', [tok, m, true]); if (!r.ok) console.log('month', r.msg); return r.summary; };
const lossRow = (d, cid, amt, w) => [d, '군포1캠프', cid, '분실', '상품', 1, amt, '러너', w, '물건'];
const oct = mk('2026-09-26', '2026-10-25', (d) => [row('배송', 'adrv01', '212A', d, 150, 1000, 50), row('배송', 'bdrv01', '212B', d, 120, 1100, 0), row('배송', 'cdrv01', '213A', d, 100, 1200, 30)]);
W(D.B, { insEx: 'Y' });
const s = month('2026-10', oct, []);
const r = call('adm_stlMonth', [tok, '2026-10', false]), p = r.pnl, t = s.total;
const dB = drv(s, '기사B'), dA = drv(s, '기사A');
ok(dB && dB.san === 0 && dB.goy === 0 && dB.runnerIns === 0 && dA.san > 0 && dA.goy > 0, '1 차림: 보험 제외 기사는 정산서 보험 0 · 다른 기사는 공제 있음');
const bySlips = s.drivers.reduce((n, d) => n + d.san + d.goy + d.runnerIns, 0);
ok(p.ins.total === bySlips, '2 손익표 신고액 = 기사별 정산서 합계 ' + bySlips + ' (지금 ' + p.ins.total + ')');
ok(p.ins.sanD === t.san && p.ins.goyD === t.goy, '3 기사분 = 정산서 산재 ' + t.san + ' · 고용 ' + t.goy + ' (지금 ' + p.ins.sanD + ' · ' + p.ins.goyD + ')');
ok(p.runnerIns === t.runnerIns && p.ins.runnerAmt === t.runnerIns, '4 러너 부담 = 정산서 러너분 합계 ' + t.runnerIns + ' (지금 ' + p.runnerIns + ')');
ok(p.insGap === 0, '5 기본 요율 그대로면 보험 차액 0 (지금 ' + p.insGap + ')');
ok(p.net === p.profit - p.runnerIns + p.insGap - p.staff - p.staffEr - p.cost, '6 당기순이익 식 그대로');
const fund = call('adm_stlFund', [tok, '2026-10']);
const fi = (fund.items || []).find((x) => x.key === 'ins');
ok(fi && fi.plan === bySlips, '7 자금배분의 산재고용 이체도 같은 금액 (' + (fi ? fi.plan : fund.msg) + ')');
// 정산서 · 지급액은 안 바뀜: 정산서 줄 = 요율 식 그대로
MON = '2026-10'; const slA = slipOf(s, '기사A');
ok(line(slA, '산재보험').amt === dA.san && line(slA, '고용보험').amt === dA.goy && dA.net === dA.invoice - dA.san - dA.goy - dA.depDed + dA.depAdd, '8 기사 정산서 · 실입금 식 그대로');
// 합계가 없는 예전 마감 달: 예전 셈 그대로
const oldSum = { closed: true, drivers: [{}], total: { supply: 9124091, san: 67870, goy: 0 }, company: {} };
const po = J('stlPnl_("2026-09", ' + JSON.stringify(oldSum) + ').ins');
ok(!po.bySlip && po.bosu === Math.round(9124091 * (1 - po.exp)) && po.sanD === Math.round(po.bosu * po.san * (1 - po.runner)) && po.total === po.sanD + po.goyD + po.runnerAmt, '9 합계가 없는 예전 마감 달은 예전 셈 (' + po.total + ')');
ok(p.ins.bySlip === true, '10 새로 계산한 달은 기사별 합계 표시');
const ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok((ad.match(/bySlip \? '기사별 정산서 합계/g) || []).length === 4, '11 화면 두 표의 기사분 줄 설명이 「기사별 정산서 합계」로');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
