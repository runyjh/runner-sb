// S650 마지막 재검토 반영: 이체 파일 명단을 서버에 적음(지급 완료 · 중복 이체 기준) · 부분 저장 때 다른 작성 줄 안 지움 · 일부 지급한 달 확정 풀기
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '무직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-5', from: '2026-11' }, { name: '기직원', kind: '근로소득', related: 'Y', pay: '800000', bank: '우리', account: '1002-6', from: '2026-11' }]));
  var row = function (n, base) { return { name: n, base: base, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0 }; };
  var S = function (m) { return adm_payList('x', m).stamp; };
  adm_paySave('x', '2026-11', [row('무직원', 1000000)], '확정', S('2026-11'));
  out.draftMark = adm_payFileMark('x', '2026-12', ['무직원'], S('2026-12'));
  out.mark = adm_payFileMark('x', '2026-11', ['무직원'], S('2026-11'));
  out.filed = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '무직원'; })[0].filed;
  out.staleMark = adm_payFileMark('x', '2026-11', ['무직원'], 'old');
  // 부분 저장: 기직원 작성 줄이 있을 때 다른 줄만 보내도 안 지움
  adm_paySave('x', '2027-02', [row('무직원', 1000000), row('기직원', 800000)], '작성', S('2027-02'));
  adm_paySave('x', '2027-02', [row('무직원', 1000000)], '작성', S('2027-02'));
  out.kept = stlRead_('stl_payroll').filter(function (r) { return r.month === '2027-02'; }).map(function (r) { return r.name; }).sort();
  // 일부 지급: 무직원 지급 완료 · 기직원 확정 → 기직원만 확정 풀기
  adm_paySave('x', '2027-03', [row('무직원', 1000000), row('기직원', 800000)], '확정', S('2027-03'));
  adm_payPaid('x', '2027-03', ['무직원'], true, '2027-04-10', S('2027-03'));
  out.undo = adm_paySave('x', '2027-03', [row('기직원', 800000)], '작성', S('2027-03'));
  out.st = stlRead_('stl_payroll').filter(function (r) { return r.month === '2027-03'; }).map(function (r) { return r.name + ':' + r.status; }).sort();
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.mark && a.mark.ok && a.filed && a.draftMark.ok === false, '1 이체 파일 명단을 서버에 적음 (확정 줄만)');
  ok(a.staleMark && a.staleMark.ok === false, '2 옛 화면으로는 이체 파일 못 만듦');
  ok(JSON.stringify(a.kept) === JSON.stringify(['기직원', '무직원']), '3 일부 줄만 저장해도 다른 작성 줄을 지우지 않음 ' + JSON.stringify(a.kept));
  ok(a.undo && a.undo.ok && JSON.stringify(a.st) === JSON.stringify(['기직원:작성', '무직원:지급완료']), '4 일부 지급한 달도 지급 안 한 직원만 확정 풀기 ' + JSON.stringify(a.st));
})();
