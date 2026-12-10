// S657 인건비: 쿠팡정산 통장에서 바로 지급하면 15일 줄 = 실지급 · 다음 달 10일 세금 일정에 「직원 4대보험」(근로자분 + 사업주분 추정)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, oR = stlResult_, oM = stlMonths_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var M = '2031-03';
  stlResult_ = function (m) { return { summary: { drivers: [], company: {}, total: {}, dates: { pay: '2031-04-15' } }, slips: {} }; };
  stlMonths_ = function () { return { withData: [M] }; };
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '보험직원'; }).concat([{ name: '보험직원', kind: '근로소득', related: 'Y', pay: '2300000', bank: '우리', account: '1002-1', from: '2031-01' }]));
  stlWriteAll_('stl_bank', [{ name: '쿠팡정산', role: '쿠팡 입금' }, { name: '인건비 통장', role: '인건비' }]);
  var S = function () { return adm_payList('x', M).stamp; };
  adm_paySave('x', M, [{ name: '보험직원', base: 2300000, free: 200000, pension: 0, health: 82680, care: 10860, employ: 0, incTax: 33520, locTax: 3350, other: 0 }], '확정', S());
  var P = stlPnl_(M, stlResult_(M).summary); out.pnl = [P.staff, P.staffNet, P.staffWht, P.staffIns];
  var al = stlAllocRows_(); stlWriteAll_('stl_alloc', stlRead_('stl_alloc').map(cp).map(function (r) { if (r.label === '인건비') r.bank = '쿠팡정산'; return r; }));
  var f1 = stlFund_(M).items.filter(function (x) { return x.key === 'staff'; })[0]; out.direct = [f1.plan, f1.staffDirect, f1.bank];
  stlWriteAll_('stl_alloc', stlRead_('stl_alloc').map(cp).map(function (r) { if (r.label === '인건비') r.bank = '인건비 통장'; return r; }));
  var f2 = stlFund_(M).items.filter(function (x) { return x.key === 'staff'; })[0]; out.moved = [f2.plan, !!f2.staffDirect, f2.bank];
  stlWriteAll_('stl_alloc', stlRead_('stl_alloc').map(cp).map(function (r) { if (r.label === '인건비') r.bank = ''; return r; }));
  stlWriteAll_('stl_bank', [{ name: '쿠팡정산', role: '쿠팡 입금' }]);
  var f3 = stlFund_(M).items.filter(function (x) { return x.key === 'staff'; })[0]; out.empty = [f3.plan, !!f3.staffDirect];
  stlWriteAll_('stl_bank', [{ name: '쿠팡정산', role: '쿠팡 입금' }, { name: '인건비 통장', role: '인건비' }]);
  stlResult_ = function () { throw new Error('정산 자료 없음'); };
  out.noSum = stlTax_(M).items.filter(function (x) { return x.key === 'sins|' + M; }).map(function (x) { return x.est; });
  stlResult_ = function (m) { return { summary: { drivers: [], company: {}, total: {}, dates: { pay: '2031-04-15' } }, slips: {} }; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).map(function (r) { if (r.name === '보험직원') r.to = '2031-02'; return r; }).concat([{ name: '보험직원2', kind: '근로소득', pay: '2300000', from: M }]));
  var P2 = stlPnl_(M, stlResult_(M).summary); out.rename = [P2.staff, P2.staffN];
  var T = adm_stlTable('x', 'staff', M); out.del = adm_stlTableSave('x', 'staff', M, T.rows.filter(function (r) { return r.name !== '보험직원'; }).map(function (r) { var o = {}; T.cols.forEach(function (c) { o[c.k] = r[c.k]; }); return o; }), T.seen);
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '맞바꿀직원', kind: '근로소득', pay: '1000000', from: '2031-01' }]));
  var T2 = adm_stlTable('x', 'staff', M); out.swap = adm_stlTableSave('x', 'staff', M, T2.rows.map(function (r) { var o = { _row: r._row }; T2.cols.forEach(function (c) { o[c.k] = r[c.k]; }); if (o.name === '보험직원') o.name = '맞바꿀직원'; else if (o.name === '맞바꿀직원') o.name = '보험직원'; return o; }), T2.seen);
  out.edit = adm_stlTableSave('x', 'staff', M, T2.rows.map(function (r) { var o = { _row: r._row }; T2.cols.forEach(function (c) { o[c.k] = r[c.k]; }); if (o.name === '보험직원') o.memo = '메모만'; return o; }), T2.seen);
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '맞바꿀직원'; }));
  T = adm_stlTable('x', 'staff', M);
  out.ren = adm_stlTableSave('x', 'staff', M, T.rows.map(function (r) { var o = {}; T.cols.forEach(function (c) { o[c.k] = r[c.k]; }); if (o.name === '보험직원') o.name = '보험직원X'; return o; }), T.seen);
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '보험직원2'; }).map(function (r) { if (r.name === '보험직원') r.to = ''; return r; }));
  var tx = stlTax_(M).items; out.sins = tx.filter(function (x) { return x.key === 'sins|' + M; }).map(function (x) { return [x.kind, x.due, x.est, x.bank]; });
  out.wht = tx.filter(function (x) { return x.key === 'wht|' + M; }).map(function (x) { return [x.est, x.due]; });
  out.save = adm_stlTaxSave('x', M, 'sins|' + M, { amt: '187000', date: '2031-04-10' });
  out.after = stlTax_(M).items.filter(function (x) { return x.key === 'sins|' + M; }).map(function (x) { return [x.amt, x.bank]; });
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 400); }
finally { requireAdmin_ = oa; stlResult_ = oR; stlMonths_ = oM; }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  ok(JSON.stringify(a.pnl) === JSON.stringify([2500000, 2369590, 36870, 93540]), '1 손익은 세전 그대로 · 실지급 · 원천세 · 4대보험 근로자분 ' + JSON.stringify(a.pnl));
  ok(JSON.stringify(a.direct) === JSON.stringify([2369590, true, '쿠팡정산']), '2 쿠팡정산에서 바로 지급하면 15일 인건비 = 실지급 ' + JSON.stringify(a.direct));
  ok(JSON.stringify(a.moved) === JSON.stringify([2593540, false, '인건비 통장']), '3 인건비 통장으로 옮기면 세전 + 사업주 4대보험 추정 ' + JSON.stringify(a.moved));
  ok(JSON.stringify(a.sins) === JSON.stringify([['직원 4대보험', '2031-04-10', 187080, '인건비 통장']]), '4 다음 달 10일 직원 4대보험 = 근로자분 × 2 (사업주분 추정) ' + JSON.stringify(a.sins));
  ok(JSON.stringify(a.empty) === JSON.stringify([2369590, true]), '4-2 인건비 통장을 비우면 쿠팡정산에서 바로 지급 (실지급 · 화면도 같은 판정) ' + JSON.stringify(a.empty));
  ok(JSON.stringify(a.noSum) === JSON.stringify([187080]), '4-3 쿠팡 정산 자료가 없는 달도 직원 4대보험 일정은 나옴 ' + JSON.stringify(a.noSum));
  ok(JSON.stringify(a.rename) === JSON.stringify([4800000, 2]), '4-4 직원마다: 대장에 있으면 대장, 없으면 직원 탭 월 급여 (대장 뒤 입사자도 셈) ' + JSON.stringify(a.rename));
  ok(a.swap && !a.swap.ok && /이름을 바꿀 수 없/.test(a.swap.msg), '4-6 두 직원 이름 맞바꾸기도 막음 ' + (a.swap && a.swap.msg));
  ok(a.edit && a.edit.ok, '4-7 이름 그대로 다른 칸만 고치면 저장됨 ' + JSON.stringify(a.edit));
  ok(a.del && !a.del.ok && /종료월/.test(a.del.msg) && a.ren && !a.ren.ok, '4-5 급여대장 기록이 있는 직원은 지우거나 이름을 바꿀 수 없음 ' + (a.del && a.del.msg));
  ok(a.wht && a.wht[0] && a.wht[0][0] === 36870, '5 원천세 일정은 그대로 ' + JSON.stringify(a.wht));
  ok(a.save && a.save.ok && JSON.stringify(a.after) === JSON.stringify([[187000, '인건비 통장']]), '6 직원 4대보험 낸 금액 저장됨 (고지서 금액) ' + JSON.stringify(a.save) + JSON.stringify(a.after));
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
