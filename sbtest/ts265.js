// (S265) 퇴사 보류금 반환을 퇴사월 다다음 달로 (분실파손이 두 달 뒤 정산에도 들어옴) · 실입금 마이너스 퇴사자 안내
//  사용: node sbtest/ts265.js <runner-allinone 폴더>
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
// 기사A · 기사C: 10월 퇴사 (보류금 100,000) · 기사A 는 12월(다다음 달)에도 본인 배송이 있음
W(D.A, { workStatus: '퇴사', leaveDate: '2026-10-20' }); W(D.C, { workStatus: '퇴사', leaveDate: '2026-10-20' });
ev("stlAppend_('stl_leave', [{ name: '기사A', acct: 'adrv01', month: '2026-10', amt: '100000', memo: '' }, { name: '기사C', acct: 'cdrv01', month: '2026-10', amt: '', memo: '' }]); stlAppend_('stl_close', [{ month: '2026-10', at: '2026-11-15 10:00:00', admin: '대표' }]); 1");
const mk = (from, to, f) => { const o = []; for (let t = Date.parse(from + 'T00:00:00Z'); t <= Date.parse(to + 'T00:00:00Z'); t += 864e5) { const d = new Date(t).toISOString().slice(0, 10); f(d).forEach((x) => o.push(x)); } return o; };
let MON = '2026-11';
const slipOf = (s, nm) => { const d = ((s && s.drivers) || []).find((x) => x.name === nm); return d ? JSON.stringify(call('adm_stlSlip', [tok, MON, d.id])) : ''; };
const month = (m, rawM, lossM) => { MON = m; const im = call('adm_stlImport', [tok, { month: m, round: 1, file: m + '.xlsx', raw: rawM, loss: lossM || [] }]); if (!im.ok) console.log('import ' + m, im.msg); return call('adm_stlMonth', [tok, m, true]).summary; };
const nRet = (t) => (t.match(/"보류금 반환"/g) || []).length;
// 11월 (퇴사월 다음 달): 기사C 는 배송 없음 · 늦게 들어온 분실파손 9,800 만 있음
let s = month('2026-11', mk('2026-10-26', '2026-11-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0)]), [['2026-10-15', '군포1캠프', 'cdrv01', '분실', '상품', 1, 9800, '러너', 'W9', '물건']]);
const c11 = slipOf(s, '기사C'), dC = (s.drivers || []).find((x) => x.name === '기사C');
ok(dC && !nRet(c11) && dC.net === 0, '1 퇴사월 다음 달: 보류금 반환 안 함 · 마이너스는 넘김(S266) → 실입금 ' + (dC ? dC.net : '없음'));
const wh = (s.warnings || []).find((w) => w.key === 'leaveHold'), wm = (s.warnings || []).find((w) => w.key === 'minus');
ok(!wh || !(wh.items || []).length, '2 「퇴사 후 근무로 미룸」 경고는 안 뜸 (잡아 두는 달)');
ok(!wm || !/기사C/.test(JSON.stringify(wm.items)), '3 보류 중 마이너스는 넘기므로 실입금 마이너스 경고에 안 뜸 (S266)');
const tb = call('adm_stlTable', [tok, 'leave', '2026-11']);
const rowC = ((tb && tb.rows) || []).find((r) => /기사C/.test(JSON.stringify(r)));
ok(rowC && rowC._calc && rowC._calc.back === '2026-12' && /익월·익익월/.test(rowC._calc.memo), '4 퇴사자 보류금 설정: 반환 정산월 = 다다음 달 2026-12 (' + (rowC && rowC._calc ? rowC._calc.back : JSON.stringify(tb).slice(0, 120)) + ')');
const cl11 = call('adm_stlClose', [tok, '2026-11', true]); ok(cl11.ok, '5 11월 마감' + (cl11.ok ? '' : ' ' + cl11.msg));
// 12월 (다다음 달): 기사C 배송 없음 → 반환 · 기사A 는 본인 배송 있음 → 한 달 더 미룸
s = month('2026-12', mk('2026-11-26', '2026-12-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0), row('배송', 'adrv01', '212A', d, 50, 1000, 0)]));
const c12 = slipOf(s, '기사C'), a12 = slipOf(s, '기사A');
ok(nRet(c12) === 1 && !/미뤘던/.test(c12) && /100000/.test(c12), '6 다다음 달: 기사C 보류금 100,000 반환 (한 번 · 「미뤘던 것」 아님)');
const wh12 = (s.warnings || []).find((w) => w.key === 'leaveHold');
ok(!nRet(a12) && wh12 && /기사A/.test(JSON.stringify(wh12.items)), '7 다다음 달에 본인 배송이 있는 기사A 는 한 달 더 미룸 + 경고');
const cl12 = call('adm_stlClose', [tok, '2026-12', true]); ok(cl12.ok, '8 12월 마감' + (cl12.ok ? '' : ' ' + cl12.msg));
// 2027-01: 기사A 반환(미뤘던 것) · 기사C 는 다시 안 줌
s = month('2027-01', mk('2026-12-26', '2027-01-25', (d) => [row('배송', 'bdrv01', '212B', d, 120, 1100, 0)]), [['2026-12-01', '군포1캠프', 'cdrv01', '분실', '상품', 1, 5000, '러너', 'W8', '물건']]);
const c01 = slipOf(s, '기사C'), a01 = slipOf(s, '기사A');
ok(nRet(a01) === 1 && /미뤘던/.test(a01), '9 그다음 달: 기사A 미뤘던 보류금 반환');
ok(!nRet(c01), '10 기사C 는 두 번 주지 않음');
const wm01 = (s.warnings || []).find((w) => w.key === 'minus');
ok(wm01 && /기사C/.test(JSON.stringify(wm01.items)) && /퇴사자: 보류금 반환 뒤에 늦게 들어온 공제/.test(JSON.stringify(wm01.items)), '10-1 반환 뒤에 들어온 공제 → 실입금 마이너스 경고에 퇴사자 안내 문구');
const src = require('fs').readFileSync(path.join(SRC, 'Settle.gs'), 'utf8');
ok(/stlDates_\(stlAddMonth_\(m, 2\)/.test(src), '11 정산서 안내 문구의 반환일 = 다다음 달 정산 지급일');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
