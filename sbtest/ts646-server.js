// S646 S645 재검토(Gemini · Codex) 반영 (로컬 시험 서버 _uisrv.js · /__eval): 상쇄 줄 손익 · 통장 이름 대조 · 화면 상태값 필수 · 쉰 달 0원 안 옮김
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var L = stlRead_('stl_staff'); stlWriteAll_('stl_staff', L.concat([
    { name: '상쇄직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-1', from: '2026-11' },
    { name: '쉰직원', kind: '근로소득', related: 'Y', pay: '1500000', bank: '우리', account: '1002-2', from: '2026-11' }]));
  var row = function (n, base, hea, inc) { return { name: n, base: base, free: 0, pension: 0, health: hea, care: 0, employ: 0, incTax: inc, locTax: 0, other: 0 }; };
  var S = function (m) { return adm_payList('x', m).stamp; };
  out.s1 = adm_paySave('x', '2026-11', [row('상쇄직원', 0, 50000, -50000), row('쉰직원', 0, 0, 0)], '확정', S('2026-11'));
  var P = stlPnl_('2026-11', { drivers: [], company: {} }); out.pnl = [P.staff, P.staffWht, P.staffN];
  out.tp = (adm_stlTaxPack('x', ['2026-11'], '').staff || []).filter(function (x) { return x.name === '상쇄직원' || x.name === '쉰직원'; }).map(function (x) { return [x.name, x.pay, x.wht]; });
  out.noStamp = [adm_paySave('x', '2026-11', [row('상쇄직원', 0, 0, 0)], '작성'), adm_payPaid('x', '2026-11', ['상쇄직원'], true, '2026-12-10')];
  out.next = adm_payList('x', '2026-12').rows.filter(function (x) { return x.name === '쉰직원'; })[0];
  out.nm = [payNameIn_('급여 김민수', '김민수'), payNameIn_('급여김민수', '김민수'), payNameIn_('김민수 급여', '김민'), payNameIn_('Anna pay', 'Ann'), payNameIn_('pay Ann', 'Ann'), payNameIn_('(주)러너 김민수11월', '김민수')];
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.s1 && a.s1.ok, '1 지급 0원 · 건강보험 +5만 · 소득세 −5만 상쇄 줄도 확정 ' + JSON.stringify(a.s1));
  ok(a.pnl && a.pnl[1] === -50000 && a.pnl[2] === 1, '2 상쇄 줄의 원천세 환급(−5만)이 손익에 들어감 · 쉰 직원은 안 셈 ' + JSON.stringify(a.pnl));
  ok(JSON.stringify(a.tp) === JSON.stringify([['상쇄직원', 0, -50000]]), '3 세무사 자료에도 상쇄 줄 · 쉰 직원은 직원 탭 월급으로 안 들어감 ' + JSON.stringify(a.tp));
  ok(a.noStamp.every((r) => r && r.ok === false && /다른 창/.test(r.msg)), '4 화면 상태값 없이 저장 · 지급 완료는 막음');
  ok(a.next && a.next.base === 1500000, '5 지난달 0원(쉰 달)이면 다음 달 초안은 직원 탭 월 급여로 ' + (a.next && a.next.base));
  ok(JSON.stringify(a.nm) === '[true,true,false,false,true,true]', '6 통장 이름: 「급여 김민수」 · 「급여김민수」 OK · 「김민」≠김민수 · 「Ann」≠Anna ' + JSON.stringify(a.nm));
})();
