// (S517) 이달 예상: 쿠팡 자료가 없는 날은 기사스케줄로 채워 정산서와 같은 계산 · 실제 정산은 그대로 · 사용: node sbtest/ts517.js <runner-allinone 폴더>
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
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [];
const row = (kind, cid, route, d, qty, price, inc, fresh) => [kind, cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, inc, qty * price, qty * inc, qty * (price + inc), fresh || 0];
dates.forEach((d, i) => {
  if (i % 7 !== 0) raw.push(row('배송', 'adrv01', '212A', d, 150 + i, 1000, 50));
  if (i % 3 === 0) raw.push(row('배송', 'bdrv01', '212B', d, 120, 1100, 0));
  if (i % 7 !== 3) raw.push(row('배송', 'cdrv01', '213A', d, 170, 1200, 30));
  if (i % 10 === 0) raw.push(['재사용포장재 회수 인센티브', 'adrv01', '', d, '군포1캠프', '', '', 0, 0, 0, 0, 0, 0, 0, 12345]);
});
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
let im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]); if (!im.ok) console.log('import', im.msg);
// 12월 정산 (11/26 ~ 12/25): 쿠팡 자료는 11/26 ~ 11/28 (기사A 하루 200건) 만 · 오늘 12/4
KDate.__setClock(() => Date.parse('2026-12-04T10:00:00+09:00'));
im = call('adm_stlImport', [tok, { month: '2026-12', round: 1, file: 't2.xlsx', raw: ['2026-11-26', '2026-11-27', '2026-11-28'].map((d) => row('배송', 'adrv01', '212A', d, 200, 1000, 50)), loss: [] }]); if (!im.ok) console.log('import12', im.msg);
// 기사C: 12/10 부터 213A 일시단가 990
ev("stlAppend_('stl_tmp', [{ name: '기사C', driverId: '" + D.C + "', from: '2026-12-10', to: '', price: '990', routes: '213A', memo: '' }]); stlBump_(); 1");
const P = []; for (let t = Date.parse('2026-11-29T00:00:00Z'); t <= Date.parse('2026-12-25T00:00:00Z'); t += 864e5) P.push(new Date(t).toISOString().slice(0, 10));
const cells = [];
const dow = (d) => new Date(d + 'T00:00:00Z').getUTCDay();
P.forEach((d) => {
  cells.push({ row: D.A, date: d, value: dow(d) === 0 ? '휴무' : '출근', old: '' });
  cells.push({ row: D.C, date: d, value: dow(d) === 0 ? '휴무' : '출근', old: '' });
  if (dow(d) === 3) cells.push({ row: D.B, date: d, value: '212B', old: '' });
});
cells.push({ row: D.B, date: '2026-12-05', value: '213B', old: '' });
const ia = cells.findIndex((c) => c.row === D.A && c.date === '2026-12-09'); cells[ia].value = '군포1 212B (asub01) 업무등록'; // 서브아이디로 다른 노선 (실제 스케줄 칸 모양) // 지난 두 달 쿠팡 자료가 없는 노선 → 예상에서 빠지고 알려 줌
const sv = call('adm_schSave', [tok, cells]); if (!sv.ok) console.log('sch', sv.msg);
const before = call('adm_stlMonth', [tok, '2026-12', true]).summary;
const f = call('adm_stlForecast', [tok, '', true]);
ok(f.ok && f.month === '2026-12', '1 이달 예상 = 오늘 기준 정산월 2026-12 → ' + (f.ok ? f.month : f.msg));
ok(f.days && f.days.real === 3 && f.days.fc === 27 && f.days.total === 30, '2 쿠팡 자료 3일 + 스케줄 예상 27일 → ' + JSON.stringify(f.days));
// 기사A 212A 하루 1인 평균 (11월 · 30건 넘는 날)
// (S522) 예상 건수 = 노선 하루 물량(모든 아이디 합)의 같은 요일 평균 ÷ 그날 그 노선을 맡은 사람 수
const dowAvg = (route) => { const tot = {}; raw.filter((r) => r[0] === '배송' && r[2] === route).forEach((r) => { tot[r[3]] = (tot[r[3]] || 0) + r[7]; }); const by = [[], [], [], [], [], [], []], all = []; Object.keys(tot).forEach((d) => { const q = tot[d]; if (q <= 30) return; all.push(q); by[dow(d)].push(q); }); const av = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length; const A0 = av(all); return by.map((xs) => (xs.length >= 3 ? av(xs) : A0)); };
const d212A = dowAvg('212A'), d212B = dowAvg('212B');
const daysA = P.filter((d) => dow(d) !== 0 && d !== '2026-12-09'); // 12/9 는 서브아이디로 212B
const fcA = daysA.reduce((s, d) => s + Math.round(d212A[dow(d)]), 0);
const avgB = Math.round(d212B[dow('2026-12-09')] / 2); // 12/9 212B = 기사A(서브) + 기사B 두 사람 → 노선 물량을 반씩
const A = (f.rows || []).find((x) => x.name === '기사A'), B = (f.rows || []).find((x) => x.name === '기사B'), C = (f.rows || []).find((x) => x.name === '기사C');
ok(A && A.fcQty === fcA + avgB && A.qty === 600 + fcA + avgB, '3 기사A 건수 = 실제 600 + 예상 (212A 같은 요일 노선 물량 ' + daysA.length + '일 = ' + fcA + ') + 12/9 212B 반 ' + avgB + ' → ' + (A && A.qty + ' (예상 ' + A.fcQty + ')'));
const sA = call('adm_stlForecastSlip', [tok, f.month, A.id]);
ok(sA.ok && sA.forecast && sA.slip.row.invoice === A.invoice && A.invoice > 0, '4 예상 정산서 = 표의 계산서 금액 → ' + (sA.ok ? sA.slip.row.invoice + ' / ' + A.invoice : sA.msg));
const r212 = (sA.slip.routes || []).filter((x) => x.route === '212A');
ok(r212.length === 1 && r212.every((x) => x.unit === 800) && r212.reduce((s, x) => s + x.qty, 0) === A.qty - avgB, '5 단가 = 정산서와 같은 규칙 (기사A 고정 800 · 실제 · 예상이 한 줄) → ' + r212.map((x) => x.unit + '/' + x.qty).join(' '));
ok(sA.slip.row.fresh > 0, '6 프레시백 = 지난달 하루 평균으로 채움 → ' + sA.slip.row.fresh);
ok((sA.slip.routes || []).some((x) => x.route === '212B' && x.qty === avgB), '6-2 서브아이디 업무등록 칸 = 그 아이디 · 그 노선으로 (기사A 정산에 합산 · 같은 날 같은 노선 두 사람 → 반씩) → ' + (sA.slip.routes || []).map((x) => x.route + '/' + x.qty).join(' '));
const sC = call('adm_stlForecastSlip', [tok, f.month, C.id]).slip;
const cu = (sC.routes || []).filter((x) => x.route === '213A').map((x) => x.unit + '/' + x.how);
ok(cu.some((x) => /^990\/일시/.test(x)) && cu.some((x) => !/일시/.test(x)), '7 일시단가는 기간대로 (12/10 부터 990 · 그 전은 원래 단가) → ' + cu.join(' '));
ok(B && B.fcQty > 0 && (f.miss || []).some((m) => /213B/.test(m)), '8 스케줄에 적힌 다른 노선도 채움 · 자료 없는 노선은 알려 줌 → ' + (B && B.fcQty) + ' / ' + JSON.stringify(f.miss));
const after = call('adm_stlMonth', [tok, '2026-12', false]).summary;
const qa = (s) => ((s.drivers || []).find((x) => x.name === '기사A') || {}).qty;
ok(qa(before) === 600 && qa(after) === 600 && after.rawRows === before.rawRows, '9 실제 정산은 그대로 (예상 줄이 섞이지 않음) → ' + qa(before) + ' / ' + qa(after));
const drvTok = ev("createSession_('" + D.A + "', true).token");
const deny = call('adm_stlForecast', [drvTok, '', false]);
ok(!deny.ok, '10 기사는 못 봄 → ' + (deny.msg || '').slice(0, 40));
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
