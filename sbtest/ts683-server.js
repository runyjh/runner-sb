// S683 손익표: 직원 4대보험 사업주분 (회사 부담)을 비용으로 · 고지 금액을 적으면 그 금액 − 근로자분 (시험용 가짜 금액)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, oR = stlResult_, oM = stlMonths_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var M = '2032-05';
  stlResult_ = function (m) { return { summary: { drivers: [], company: {}, total: { profit: 10000000 }, dates: { pay: '2032-06-15' } }, slips: {} }; };
  stlMonths_ = function () { return { withData: [M] }; };
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '시험직원A'; }).concat([{ name: '시험직원A', kind: '근로소득', pay: '1000000', from: '2032-01' }]));
  stlWriteAll_('stl_bank', [{ name: '쿠팡정산', role: '쿠팡 입금' }, { name: '인건비 통장', role: '인건비' }]);
  stlWriteAll_('stl_alloc', stlRead_('stl_alloc').map(cp).map(function (r) { if (r.label === '인건비') r.bank = '인건비 통장'; return r; }));
  var S = function () { return adm_payList('x', M).stamp; };
  adm_paySave('x', M, [{ name: '시험직원A', base: 1000000, free: 0, pension: 10000, health: 20000, care: 3000, employ: 7000, incTax: 5000, locTax: 500, other: 0 }], '확정', S());
  var P = stlPnl_(M, stlResult_(M).summary);
  out.est = [P.staffIns, P.staffEr, P.staffErBilled, P.net, P.profit - P.runnerIns + P.insGap - P.staff - P.cost];
  out.fund = stlFund_(M).items.filter(function (x) { return x.key === 'staff'; }).map(function (x) { return x.plan; });
  out.year = adm_stlPnl('x', M).rows.filter(function (r) { return r.month === M; }).map(function (r) { return [r.staffEr, r.net]; });
  out.dash = adm_stlReportYear('x', M).rows.filter(function (r) { return r.month === M; }).map(function (r) { return [r.staffEr, r.opex, r.net]; });
  adm_stlTaxSave('x', M, 'sins|' + M, { amt: '85000', date: '2032-06-10' });
  var P2 = stlPnl_(M, stlResult_(M).summary); out.paid = [P2.staffEr, P2.staffErBilled, P2.net];
  out.fund2 = stlFund_(M).items.filter(function (x) { return x.key === 'staff'; }).map(function (x) { return x.plan; });
  adm_stlTaxSave('x', M, 'sins|' + M, { amt: '30000', date: '2032-06-10' });
  out.low = stlPnl_(M, stlResult_(M).summary).staffEr;
  adm_stlTaxSave('x', M, 'sins|' + M, { amt: '', date: '' });
  out.cleared = [stlPnl_(M, stlResult_(M).summary).staffEr, stlPnl_(M, stlResult_(M).summary).staffErBilled];
  out.tax = stlTax_(M).items.filter(function (x) { return x.key === 'sins|' + M; }).map(function (x) { return x.est; });
  var P0 = stlPnl_('2032-04', stlResult_('2032-04').summary); out.none = [P0.staffIns, P0.staffEr];
  stlAppend_('stl_taxpay', [{ key: 'sins|2032-04', kind: '직원 4대보험', amt: '60000', date: '2032-05-10' }]); /* 대장을 나중에 지운 달 */
  var P4 = stlPnl_('2032-04', stlResult_('2032-04').summary); out.noLedger = [P4.staffEr, P4.staffErBilled, P4.staffErBill];
  adm_paySave('x', M, [{ name: '시험직원A', base: 1000000, free: 0, pension: -10000, health: -20000, care: 0, employ: 0, incTax: 5000, locTax: 500, other: 0 }], '확정', S());
  out.neg = stlPnl_(M, stlResult_(M).summary).staffEr;
  adm_paySave('x', M, [{ name: '시험직원A', base: 1000000, free: 0, pension: 10000, health: 20000, care: 3000, employ: 7000, incTax: 5000, locTax: 500, other: 0 }], '확정', S());
  adm_stlTaxSave('x', M, 'sins|' + M, { amt: '120000', date: '2032-06-10' });
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '시험직원C', kind: '3.3%', pay: '500000', from: '2032-01' }]));
  var P5 = stlPnl_(M, stlResult_(M).summary); out.biz = [P5.staffEr, !!P5.staffErHalf];
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '시험직원D', kind: '근로소득', pay: '900000', from: '2032-01' }]));
  var P6 = stlPnl_(M, stlResult_(M).summary); out.part = [P6.staffEr, !!P6.staffErHalf];
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 400); }
finally { requireAdmin_ = oa; stlResult_ = oR; stlMonths_ = oM; }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  const e = a.est || [];
  ok(e[0] === 40000 && e[1] === 40000 && e[2] === false, '1 고지 금액 없으면 회사 부담 = 근로자분과 같은 금액 (추정) ' + JSON.stringify(e));
  ok(e[3] === e[4] - 40000, '2 당기순이익에서 회사 부담 4대보험을 뺌 ' + JSON.stringify(e));
  ok(JSON.stringify(a.fund) === JSON.stringify([1040000]), '3 인건비 통장 배분 = 세전 + 회사 부담 ' + JSON.stringify(a.fund));
  ok(a.year && a.year[0] && a.year[0][0] === 40000 && a.year[0][1] === e[3], '4 월별 손익 표에도 회사 부담 ' + JSON.stringify(a.year));
  ok(a.dash && a.dash[0] && a.dash[0][0] === 40000 && a.dash[0][2] === e[3], '5 월별 보고서 줄에 회사 부담 · 운영비 합계에 포함 ' + JSON.stringify(a.dash));
  ok(JSON.stringify(a.paid) === JSON.stringify([45000, true, e[3] - 5000]), '6 고지 금액 85,000 적으면 회사 부담 = 85,000 − 근로자분 40,000 ' + JSON.stringify(a.paid));
  ok(JSON.stringify(a.fund2) === JSON.stringify([1045000]), '7 고지 금액 적은 뒤 인건비 배분도 그 금액 ' + JSON.stringify(a.fund2));
  ok(a.low === 0, '8 고지 금액이 근로자분보다 적으면 0 (음수 아님) ' + a.low);
  ok(JSON.stringify(a.cleared) === JSON.stringify([40000, false]), '9 고지 금액 지우면 다시 추정 ' + JSON.stringify(a.cleared));
  ok(JSON.stringify(a.tax) === JSON.stringify([80000]), '10 세금 일정 (근로자분 × 2) 은 그대로 ' + JSON.stringify(a.tax));
  ok(JSON.stringify(a.none) === JSON.stringify([0, 0]), '11 급여대장 없는 달은 0 ' + JSON.stringify(a.none));
  ok(JSON.stringify(a.noLedger) === JSON.stringify([30000, true, 60000]), '12 급여대장 없는 달에 고지 금액만 있으면 절반 (근로자분을 두 번 빼지 않게) ' + JSON.stringify(a.noLedger));
  ok(a.neg === 0, '13 근로자분이 음수(상쇄 줄)여도 회사 부담은 0 (순이익이 늘지 않게) ' + a.neg);
  ok(JSON.stringify(a.biz) === JSON.stringify([80000, false]), '14 대장 없는 3.3% 직원은 4대보험 없음 → 고지 120,000 − 근로자분 40,000 ' + JSON.stringify(a.biz));
  ok(JSON.stringify(a.part) === JSON.stringify([60000, true]), '15 대장 없는 근로소득 직원이 있으면 그 사람 근로자분을 몰라 고지 금액의 절반 ' + JSON.stringify(a.part));
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
