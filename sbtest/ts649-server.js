// S649 S648 재검토 반영: 지급 완료 뒤 새 직원 줄만 저장 · 확정 · 초안 상태값에 지난달 금액 · 이름 뒤 「급여」
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '병직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-3', from: '2026-11' }]));
  var row = function (n, base) { return { name: n, base: base, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0 }; };
  var S = function (m) { return adm_payList('x', m).stamp; };
  adm_paySave('x', '2026-11', [row('병직원', 1000000)], '확정', S('2026-11'));
  adm_payPaid('x', '2026-11', ['병직원'], true, '2026-12-10', S('2026-11'));
  // 새 직원
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '정직원', kind: '근로소득', related: 'Y', pay: '900000', bank: '우리', account: '1002-4', from: '2026-11' }]));
  var L = adm_payList('x', '2026-11'); out.newSt = L.rows.filter(function (x) { return x.name === '정직원'; })[0].status;
  out.again = adm_paySave('x', '2026-11', [row('병직원', 1)], '작성', L.stamp);
  out.s = adm_paySave('x', '2026-11', [row('정직원', 900000)], '확정', L.stamp);
  out.st = stlRead_('stl_payroll').filter(function (r) { return r.month === '2026-11' && (r.name === '병직원' || r.name === '정직원'); }).map(function (r) { return r.name + ':' + r.status + ':' + r.base; }).sort();
  // 초안 상태값: 지난달 금액이 바뀌면 다름
  var d0 = S('2027-06'); adm_paySave('x', '2027-05', [row('병직원', 1000000)], '작성', S('2027-05')); out.prevChg = S('2027-06') !== d0;
  out.nm = [payNameIn_('홍길동급여', '홍길동'), payNameIn_('홍길동님', '홍길동'), payNameIn_('이체 홍 길동 급여', '홍 길동')];
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.newSt === '작성' && a.again && a.again.ok === false && /이미 지급 완료/.test(a.again.msg), '1 지급 완료 줄은 못 바꿈');
  ok(a.s && a.s.ok && JSON.stringify(a.st) === JSON.stringify(['병직원:지급완료:1000000', '정직원:확정:900000']), '2 지급 완료 뒤 새 직원 줄만 확정 · 지급 완료 줄은 그대로 ' + JSON.stringify(a.st));
  ok(a.prevChg, '3 초안(저장 전) 상태값에 지난달 금액 포함');
  ok(JSON.stringify(a.nm) === '[true,false,true]', '4 이름 뒤 「급여」 OK · 「님」 등 다른 글자는 아님 ' + JSON.stringify(a.nm));
})();
