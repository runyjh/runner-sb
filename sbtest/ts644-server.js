// S644 Gemini 검토 반영 (로컬 시험 서버 _uisrv.js · /__eval): 급여 마이너스 공제 · 다른 창 저장 막기 · 확정 때 빈 줄 빼기 · 지급 완료 한 번에 · 통장 출금 이름+기간 · 경고 · 세무사 자료 · 계산서 자동 고치기 모양
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var L = stlRead_('stl_staff'); stlWriteAll_('stl_staff', L.concat([
    { name: '가족직원', kind: '근로소득', related: 'Y', pay: '2300000', bank: '우리', account: '1002-123-456789', from: '2026-11' },
    { name: '쉬는직원', kind: '근로소득', related: 'Y', pay: '0', bank: '우리', account: '1002-999-000000', from: '2026-11' },
    { name: '삼삼직원', kind: '3.3%', pay: '1000000', bank: '국민', account: '123-45-6789', from: '2026-11' }]));
  var row = function (n, base, free, pen, hea, care, emp, inc, loc) { return { name: n, base: base, free: free, pension: pen, health: hea, care: care, employ: emp, incTax: inc, locTax: loc, other: 0 }; };
  var d0 = adm_payList('x', '2026-11');
  out.stamp0 = d0.stamp;
  // 1 연말정산 환급: 소득세 마이너스
  out.s1 = adm_paySave('x', '2026-11', [row('가족직원', 2300000, 200000, 0, 82680, 10860, 0, -50000, -5000), row('쉬는직원', 0, 0, 0, 0, 0, 0, 0, 0), row('삼삼직원', 1000000, 0, 0, 0, 0, 0, 0, 0)], '작성', d0.stamp);
  out.d1 = adm_payList('x', '2026-11');
  out.neg = adm_paySave('x', '2026-11', [row('가족직원', -1, 0, 0, 0, 0, 0, 0, 0)], '작성', out.d1.stamp);
  // 2 다른 창: 옛 stamp 로 저장 → 막음
  out.stale = adm_paySave('x', '2026-11', out.d1.rows, '작성', d0.stamp);
  // 3 확정: 금액 없는 쉬는직원 줄은 빼고
  out.s3 = adm_paySave('x', '2026-11', out.d1.rows, '확정', out.d1.stamp);
  out.d3 = adm_payList('x', '2026-11');
  out.saved3 = stlRead_('stl_payroll').filter(function (r) { return r.month === '2026-11'; }).map(function (r) { return r.name; });
  // 3-2 0원 직원은 손익 · 세무사 자료에 직원 탭 월 급여로 다시 들어가지 않음
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); if (o.name === '쉬는직원') o.pay = '2300000'; return o; }));
  try { var P0 = stlPnl_('2026-11', { drivers: [], company: {} }); out.pnl0 = [P0.staff, P0.staffN]; } catch (e) { out.pnl0 = String(e.message || e); }
  out.tp0 = (adm_stlTaxPack('x', ['2026-11'], '').staff || []).filter(function (x) { return x.name === '쉬는직원'; }).length;
  // 4-0 지급 완료도 옛 화면이면 막음
  out.p40 = adm_payPaid('x', '2026-11', ['가족직원', '쉬는직원', '삼삼직원'], true, '2026-12-10', out.d1.stamp);
  // 4 지급 완료: 한 줄이라도 확정 전이면 아무것도 안 바꿈
  var all = stlRead_('stl_payroll').map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; });
  all.forEach(function (r) { if (r.name === '삼삼직원') r.status = '작성'; }); stlWriteAll_('stl_payroll', all);
  out.p4 = adm_payPaid('x', '2026-11', ['가족직원', '쉬는직원', '삼삼직원'], true, '2026-12-10', adm_payList('x', '2026-11').stamp); out.p4n = adm_payPaid('x', '2026-11', ['가족직원', '쉬는직원', '삼삼직원'], true, '2026-12-10');
  out.p4st = stlRead_('stl_payroll').filter(function (r) { return r.month === '2026-11'; }).map(function (r) { return r.status; });
  all.forEach(function (r) { if (r.name === '삼삼직원') r.status = '확정'; }); stlWriteAll_('stl_payroll', all);
  // 5 통장 출금: 이름이 다른 「직원 급여」 출금 · 24일 이전 출금은 아님 / 이름 맞고 기간 안이면 맞음
  var net = out.d3.rows.filter(function (x) { return x.name === '가족직원'; })[0].net;
  var bk = function (key, date, memo, cat) { return { month: date.slice(0, 7), key: key, bank: '우리', date: date, time: '10:00', io: '출금', amt: net, memo: memo, cat: cat, refName: '', status: '' }; };
  stlReplaceMonth_('stl_bankrows', '2026-11', [bk('k1', '2026-11-10', '가족직원', '직원 급여'), bk('k2', '2026-11-26', '다른사람', '직원 급여')]);
  out.h1 = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '가족직원'; })[0].bankHit;
  stlReplaceMonth_('stl_bankrows', '2026-12', [bk('k3', '2026-12-10', '가족직원 11월', '')]);
  stlReplaceMonth_('stl_bankrows', '2026-12', [bk('k3', '2026-12-10', '가족직원 11월', ''), bk('k4', '2026-12-11', '가족직원님', '')]);
  out.h2 = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '가족직원'; })[0].bankHit;
  // 5-3 이름 일부만 같은 사람(「가족직원」 ⊂ 「가족직원님」 는 한글이 붙어 다른 이름) · 다음 달 25일 이후는 다음 달 몫
  stlReplaceMonth_('stl_bankrows', '2026-12', [bk('k5', '2026-12-11', '가족직원님', ''), bk('k6', '2026-12-26', '가족직원', '')]);
  out.h3 = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '가족직원'; })[0].bankHit;
  // 5-4 건강보험 정산 환급(마이너스) 저장 · 다음 달 초안에는 안 옮김
  out.h5 = adm_paySave('x', '2027-01', [row('가족직원', 2300000, 0, 0, -30000, 0, 0, -10000, 0)], '작성', adm_payList('x', '2027-01').stamp);
  out.dr = adm_payList('x', '2027-02').rows.filter(function (x) { return x.name === '가족직원'; })[0];
  // 6 경고: 3.3% 소득세 0원
  out.w6 = (out.d3.rows.filter(function (x) { return x.name === '삼삼직원'; })[0] || {}).warn;
  // 7 세무사 자료: 급여 메뉴 금액
  try { var tp = adm_stlTaxPack('x', ['2026-11'], ''); out.tp = (tp.staff || []).filter(function (x) { return x.name === '가족직원'; }); out.tpErr = tp.ok === false ? tp.msg : ''; } catch (e) { out.tpErr = String(e.message || e); }
  // 8 계산서 자동 고치기: 규격 · 비고 · 외상 적은 계산서는 손댄 것으로 봄
  var it = function (o) { var r = { i1name: '11월 용역비', i1qty: 1, i1supply: 1000000 }; Object.keys(o).forEach(function (k) { r['i1' + k] = o[k]; }); return r; };
  out.sh = [tiAutoShape_(it({}), 11), tiAutoShape_(Object.assign(it({ md: '11-15' }), { date: '2026-11-15' }), 11), tiAutoShape_(Object.assign(it({ md: '11-15' }), { date: '2026-11-30' }), 11), tiAutoShape_(it({ spec: '식' }), 11), tiAutoShape_(it({ note: '메모' }), 11), tiAutoShape_(it({ qty: 2 }), 11), tiAutoShape_(Object.assign(it({}), { credit: 5 }), 11)];
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  const fam = (d) => d.rows.find((x) => x.name === '가족직원');
  ok(a.s1 && a.s1.ok && fam(a.d1).incTax === -50000 && fam(a.d1).net === 2300000 + 200000 - 82680 - 10860 + 55000, '1 연말정산 환급(소득세 마이너스)을 저장 · 실지급에 더함');
  ok(a.neg && a.neg.ok === false, '1-2 과세 지급 마이너스는 막음');
  ok(a.stale && a.stale.ok === false && /다른 창/.test(a.stale.msg), '2 다른 창에서 바뀐 달을 옛 화면으로 덮어쓰지 못함');
  ok(a.s3 && a.s3.ok && a.saved3.indexOf('쉬는직원') >= 0 && a.saved3.length === 3, '3 금액 없는 줄은 0원으로 확정 (예전: 확정 자체가 막힘)');
  ok(JSON.stringify(a.pnl0) === JSON.stringify([2300000 + 200000 + 1000000, 2]) && a.tp0 === 0, '3-2 0원 직원은 손익 · 세무사 자료에 직원 탭 월 급여로 다시 안 들어감 ' + JSON.stringify(a.pnl0) + ' ' + a.tp0);
  ok(a.p40 && a.p40.ok === false && /다른 창/.test(a.p40.msg), '4-0 옛 화면으로 지급 완료 체크도 막음');
  ok(a.p4 && a.p4.ok === false && a.p4st.indexOf('지급완료') < 0, '4 지급 완료: 확정 안 된 줄이 있으면 하나도 안 바꿈 (예전: 앞줄만 바뀜)');
  ok(!a.h1, '5 이름이 다른 출금 · 귀속월 25일 전 출금은 급여 지급으로 안 봄');
  ok(a.h2 && a.h2.date === '2026-12-10', '5-2 이름 맞고 다음 달 10일 출금은 지급으로 봄');
  ok(!a.h3, '5-3 「가족직원님」(이름 일부) · 다음 달 26일(다음 달 몫) 출금은 안 잡음');
  ok(a.h5 && a.h5.ok && a.dr && a.dr.health >= 0 && a.dr.incTax >= 0, '5-4 건강보험 환급 마이너스 저장 · 다음 달 초안엔 안 옮김 ' + JSON.stringify(a.h5));
  ok(a.w6 && a.w6.join().includes('소득세 0원'), '6 3.3% 직원 소득세 0원 경고');
  ok(!a.tpErr && a.tp && a.tp.length === 1 && a.tp[0].net === fam(a.d1).net && a.tp[0].wht === -55000 && /4대보험/.test(a.tp[0].memo), '7 세무사 자료 직원 급여 = 급여 메뉴 금액 ' + JSON.stringify(a.tpErr || a.tp));
  ok(JSON.stringify(a.sh) === '[true,true,false,false,false,false,false]', '8 품목 월일 · 규격 · 비고 · 수량 · 외상을 손으로 적은 계산서는 자동으로 덮어쓰지 않음 ' + JSON.stringify(a.sh));
})();
