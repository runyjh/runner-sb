// S647 S646 재검토(Gemini · Codex) 반영: 상태값에 금액 · 계좌 · 지급 완료는 고른 직원만 · 통장 이름 앞 한글 · 공백 이름 · 전원 0원 확정 · 상쇄 줄 안 옮김
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([
    { name: '갑직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-1', from: '2026-11' },
    { name: '을직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '', account: '', from: '2026-11' }]));
  var row = function (n, base, hea, inc) { return { name: n, base: base, free: 0, pension: 0, health: hea, care: 0, employ: 0, incTax: inc, locTax: 0, other: 0 }; };
  var S = function (m) { return adm_payList('x', m).stamp; };
  // 1 전원 0원 달도 확정
  out.zero = adm_paySave('x', '2026-10', [row('갑직원', 0, 0, 0), row('을직원', 0, 0, 0)], '확정', S('2026-10'));
  // 2 상태값에 금액 · 계좌: 시트 금액 직접 고침 → 옛 상태값 막음 / 직원 탭 계좌 고침 → 막음
  adm_paySave('x', '2026-11', [row('갑직원', 1000000, 0, 0), row('을직원', 1000000, 0, 0)], '확정', S('2026-11'));
  var s0 = S('2026-11');
  var all = stlRead_('stl_payroll').map(cp); all.forEach(function (r) { if (r.month === '2026-11' && r.name === '갑직원') r.base = 1200000; }); stlWriteAll_('stl_payroll', all);
  out.amt = adm_payPaid('x', '2026-11', ['갑직원'], true, '2026-12-10', s0);
  var s1 = S('2026-11');
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).map(function (r) { if (r.name === '갑직원') r.account = '9999-9'; return r; }));
  out.acct = adm_payPaid('x', '2026-11', ['갑직원'], true, '2026-12-10', s1);
  // 3 고른 직원만 지급 완료
  out.p3 = adm_payPaid('x', '2026-11', ['갑직원'], true, '2026-12-10', S('2026-11'));
  out.st3 = stlRead_('stl_payroll').filter(function (r) { return r.month === '2026-11'; }).map(function (r) { return r.name + ':' + r.status; }).sort();
  out.empty = adm_payPaid('x', '2026-11', [], true, '2026-12-10', S('2026-11'));
  var s2 = S('2026-11');
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).map(function (r) { if (r.name === '을직원') r.pay = '1100000'; return r; }));
  out.payChg = adm_payPaid('x', '2026-11', ['을직원'], true, '2026-12-10', s2);
  // 4 상쇄 줄(지급 0원)은 다음 달 초안에 안 옮김
  adm_paySave('x', '2027-03', [row('갑직원', 0, 50000, -50000)], '작성', S('2027-03'));
  out.d4 = adm_payList('x', '2027-04').rows.filter(function (x) { return x.name === '갑직원'; })[0];
  // 5 통장 이름
  out.nm = [payNameIn_('김민수', '민수'), payNameIn_('급여김민수', '김민수'), payNameIn_('11월급여민수', '민수'), payNameIn_('홍 길동', '홍 길동'), payNameIn_('홍길동', '홍길동')];
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.zero && a.zero.ok, '1 전원 0원인 달도 확정 (손익이 직원 탭 월 급여로 다시 세지 않게) ' + JSON.stringify(a.zero));
  ok(a.amt && a.amt.ok === false && a.acct && a.acct.ok === false, '2 시트에서 금액 · 직원 계좌를 바꾸면 옛 화면으로 지급 완료 못 함');
  ok(a.p3 && a.p3.ok && JSON.stringify(a.st3) === JSON.stringify(['갑직원:지급완료', '을직원:확정']), '3 고른 직원만 지급 완료 ' + JSON.stringify(a.st3));
  ok(a.empty && a.empty.ok === false && /골라/.test(a.empty.msg), '3-2 빈 명단은 전원으로 보지 않음 (옛 화면 요청 막음)');
  ok(a.payChg && a.payChg.ok === false, '3-3 직원 탭 월 급여를 바꿔도 옛 화면 막음');
  ok(a.d4 && a.d4.base === 1000000 && a.d4.net === 1000000, '4 상쇄 줄(지급 0원)은 다음 달 초안에 안 옮김 · 직원 탭 월 급여로');
  ok(JSON.stringify(a.nm) === '[false,true,true,true,true]', '5 통장 이름: 「민수」≠김민수 · 「급여김민수」 OK · 공백 이름 ' + JSON.stringify(a.nm));
})();
