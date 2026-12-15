// S718 15일 입금과 배분: 받는 계좌(은행·번호·예금주) · 인건비 직원별 계좌 · 용차업체 선입금 (기사정산금에서 떼어 쿠팡정산 통장에서 바로)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, oR = stlResult_, oM = stlMonths_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var M = '2031-03';
  var SAVE = {}; ['stl_vendors', 'stl_staff', 'stl_bank', 'stl_pay', 'stl_alloc', 'stl_ids'].forEach(function (t) { SAVE[t] = stlRead_(t).map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; }); }); // 끝나면 되돌림
  var VK = stlVendorKey_('히어로시험');
  var drv = function () { return [
    { id: 'g1', cid: 'g1@x', name: '일반기사', ownerId: '', net: 1000, checked: false },
    { id: VK, cid: 'v1@x', name: '히어로시험 (용차업체)', vendor: '히어로시험', net: 500, checked: false }
  ].map(function (d) { var p = stlRead_('stl_pay').filter(function (r) { return r.month === M && stlLogin_(r.acct) === d.id && stlYes_(r.checked); })[0]; if (p) { d.checked = true; d.payDate = p.date; } return d; }); };
  stlResult_ = function (m) { return { summary: { drivers: drv(), company: {}, total: { net: 1500 }, dates: { pay: '2031-04-20', coupang: '2031-04-15' } }, slips: {} }; };
  stlMonths_ = function () { return { withData: [M] }; };
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_vendors', stlRead_('stl_vendors').map(cp).filter(function (r) { return r.name !== '히어로시험'; }).concat([{ name: '히어로시험', bank: '국민은행', account: '06173704011094', holder: '(주)시험로지스', ids: 'v1@x' }]));
  stlWriteAll_('stl_ids', stlRead_('stl_ids').map(cp).filter(function (r) { return r.cid !== 'v1@x'; }).concat([{ cid: 'v1@x', role: '메인', vendor: '히어로시험' }])); // 업체 아이디 (옛 아이디 관리 방식 시험 DB)
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).filter(function (r) { return r.name !== '계좌직원'; }).concat([{ name: '계좌직원', pay: '1000000', bank: '옛은행', account: '999-0', holder: '', from: '2030-01', to: '2030-12' }, { name: ' 계좌직원', pay: '1000000', bank: '우리은행', account: '1002-111-222333', holder: '', from: '2031-01' }])); // 이력 두 줄: 그 달 줄의 계좌
  stlWriteAll_('stl_bank', [{ name: '쿠팡정산', role: '쿠팡 입금', bankName: '카카오뱅크', account: '3333-01-1111111', holder: '러너' }, { name: '기사정산', role: '기사정산', bankName: '카카오뱅크', account: '3333-02-2222222' }, { name: '대표 통장', role: '대표', bankName: '우리은행', account: '1002-9' }]);
  stlWriteAll_('stl_pay', stlRead_('stl_pay').map(cp).filter(function (r) { return r.month !== M; }));
  stlAllocRows_(); stlWriteAll_('stl_alloc', stlRead_('stl_alloc').map(cp).map(function (r) { if (r.label === '인건비' || r.label === '대표 인출') r.bank = '쿠팡정산'; if (r.label === '기사정산금') r.bank = '기사정산'; return r; }));
  var F = stlFund_(M), by = {}; F.items.forEach(function (x) { by[x.key] = x; });
  out.keys = F.items.map(function (x) { return x.key; });
  out.yong = by.yong && [by.yong.plan, by.yong.bank, by.yong.done];
  out.driver = by.driver && [by.driver.plan, by.driver.acct];
  out.yList = F.yong.map(function (x) { return [x.name, x.net, x.acct]; });
  out.owner = by.owner && by.owner.acct;
  out.staff = F.staffList.filter(function (x) { return x.name === '계좌직원'; }).map(function (x) { return [x.net, x.acct]; });
  out.dep = F.depAcct;
  out.save = adm_stlFundSave('x', M, 'yong', { done: true });
  // 입금확인: 업체는 15일 선지급처럼
  out.pay = adm_stlPayList('x', M).list.map(function (x) { return [x.id, !!x.early, !!x.yong]; });
  // 체크하면 쿠팡정산 통장에서 빠짐 (기사정산 통장은 그대로)
  out.set = adm_stlPaySet('x', M, [{ id: VK, checked: true, date: '2031-04-15' }]); // 실제 저장 경로
  out.pre = stlRead_('stl_pay').filter(function (r) { return r.month === M && stlLogin_(r.acct) === stlLogin_(VK); }).map(function (r) { return stlPreOf_(r); });
  adm_stlPaySet('x', M, [{ id: VK, checked: true, date: '2031-04-16' }]); // 다시 저장해도 pre 그대로
  var mv = stlBankMoves_().moves.filter(function (x) { return x.kind === '기사 지급' && x.month === M; });
  out.moves = mv.map(function (x) { return [x.bank, x.amt]; });
  F = stlFund_(M); out.done = F.items.filter(function (x) { return x.key === 'yong'; }).map(function (x) { return [x.done, x.date]; });
  // 업체 15일 선입금 N → 예전처럼 기사정산금에 포함
  stlWriteAll_('stl_vendors', stlRead_('stl_vendors').map(cp).map(function (r) { if (r.name === '히어로시험') r.early = 'N'; return r; }));
  out.pre2 = stlRead_('stl_pay').filter(function (r) { return r.month === M && stlLogin_(r.acct) === stlLogin_(VK); }).map(function (r) { return stlPreOf_(r); });
  out.drvAfterOff = stlFund_(M).items.filter(function (x) { return x.key === 'driver' || x.key === 'yong'; }).map(function (x) { return [x.key, x.plan]; }); // 보낸 뒤 N 으로 바꿔도 배분 그대로
  out.movesAfterOff = stlBankMoves_().moves.filter(function (x) { return x.kind === '기사 지급' && x.month === M; }).map(function (x) { return [x.bank, x.amt]; }); // 체크할 때 남긴 통장 그대로
  adm_stlPaySet('x', M, [{ id: VK, checked: false }]);
  F = stlFund_(M); out.offKeys = F.items.map(function (x) { return x.key; }); out.offDrv = F.items.filter(function (x) { return x.key === 'driver'; })[0].plan;
  stlWriteAll_('stl_vendors', stlRead_('stl_vendors').map(cp).map(function (r) { if (r.name === '히어로시험') r.early = ''; return r; }));
  // 시작 전 달(2026-10)은 그대로
  out.old = Object.keys(stlYongIds_({ drivers: drv() }, '2026-10', {})).length + '/' + Object.keys(stlYongIds_({ drivers: drv() }, '2026-11', {})).length;
  out.log = (stlFund_(M), 'ok');
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 400); }
finally { requireAdmin_ = oa; stlResult_ = oR; stlMonths_ = oM; try { Object.keys(SAVE).forEach(function (t) { stlWriteAll_(t, SAVE[t]); }); } catch (e2) { out.restore = String(e2); } }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  const J = JSON.stringify;
  ok(a.keys && a.keys.indexOf('yong') >= 0 && a.keys.indexOf('yong') < a.keys.indexOf('driver'), '1 용차업체 선입금 줄이 기사정산금 앞에 ' + J(a.keys));
  ok(J(a.yong) === J([500, '쿠팡정산', false]), '2 용차 선입금 = 업체 정산금 · 쿠팡정산 통장에서 바로 ' + J(a.yong));
  ok(a.driver && a.driver[0] === 1000 && a.driver[1] && a.driver[1].account === '3333-02-2222222', '3 기사정산금 = 전체 − 용차 · 받는 통장 계좌 ' + J(a.driver));
  ok(J(a.yList) === J([['히어로시험 (용차업체)', 500, { bank: '국민은행', account: a.yList && a.yList[0] && a.yList[0][2].account, holder: '(주)시험로지스' }]]) && /\d/.test(a.yList[0][2].account), '4 업체 계좌 · 예금주 ' + J(a.yList));
  ok(a.owner && a.owner.account === '1002-9', '5 대표 인출(바로) = 대표 통장 계좌 ' + J(a.owner));
  ok(a.staff && a.staff[0] && a.staff[0][1].holder === '계좌직원' && /1002/.test(a.staff[0][1].account) && a.staff[0][0] === 1000000 - 33000, '6 직원별 실지급 · 계좌 (예금주 비우면 이름) ' + J(a.staff));
  ok(a.dep && a.dep.holder === '러너', '7 쿠팡 입금 통장 예금주 ' + J(a.dep));
  ok(a.save && !a.save.ok, '8 선입금 줄은 자금배분 저장으로 못 씀 (입금확인 기록) ' + J(a.save));
  ok(a.pay && J(a.pay[0]) === J(['g1', false, false]) && a.pay[1][1] === true && a.pay[1][2] === true, '9 입금확인: 업체는 15일 선지급 묶음 ' + J(a.pay));
  ok(J(a.moves) === J([['쿠팡정산', -500]]), '10 업체 체크 → 쿠팡정산 통장에서 빠짐 (기사정산 통장 아님) ' + J(a.moves));
  ok(J(a.done) === J([[true, '2031-04-16']]), '11 입금확인 체크 = 배분 줄 완료 ' + J(a.done));
  ok(a.offKeys && a.offKeys.indexOf('yong') < 0 && a.offDrv === 1500, '12 업체 15일 선입금 N → 예전처럼 기사정산금에 ' + J(a.offKeys) + ' ' + a.offDrv);
  ok(a.set && a.set.ok && J(a.pre) === J(['Y']) && J(a.pre2) === J(['Y']), '9-2 입금확인 저장 때 15일 선지급 Y 남김 · 다시 저장해도 그대로 ' + J(a.set) + J(a.pre) + J(a.pre2));
  ok(J(a.drvAfterOff) === J([['yong', 500], ['driver', 1000]]), '12-3 보낸 뒤 업체를 N 으로 바꿔도 배분 금액 그대로 ' + J(a.drvAfterOff));
  ok(J(a.movesAfterOff) === J([['쿠팡정산', -500]]), '12-2 나중에 업체를 N 으로 바꿔도 이미 보낸 돈은 쿠팡정산 통장 그대로 ' + J(a.movesAfterOff));
  ok(!a.restore, '14 시험 뒤 표 되돌림 ' + (a.restore || ''));
  ok(a.old === '0/1', '13 2026-10 이전 달은 그대로 ' + a.old);
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
