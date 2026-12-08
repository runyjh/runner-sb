// S651 S650 재검토 반영: 확정 풀기 · 다시 저장에도 이체 파일 기록(filed) 남김
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var cp = function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k !== '_row') o[k] = r[k]; }); return o; };
  stlWriteAll_('stl_staff', stlRead_('stl_staff').map(cp).concat([{ name: '파일직원', kind: '근로소득', related: 'Y', pay: '1000000', bank: '우리', account: '1002-7', from: '2026-11' }]));
  var row = function (n, base) { return { name: n, base: base, free: 0, pension: 0, health: 0, care: 0, employ: 0, incTax: 0, locTax: 0, other: 0 }; };
  var S = function (m) { return adm_payList('x', m).stamp; };
  adm_paySave('x', '2026-11', [row('파일직원', 1000000)], '확정', S('2026-11'));
  adm_payFileMark('x', '2026-11', ['파일직원'], S('2026-11'));
  out.undo = adm_paySave('x', '2026-11', [row('파일직원', 1000000)], '작성', S('2026-11'));
  out.f1 = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '파일직원'; })[0].filed;
  adm_paySave('x', '2026-11', [row('파일직원', 1000000)], '확정', S('2026-11'));
  out.f2 = adm_payList('x', '2026-11').rows.filter(function (x) { return x.name === '파일직원'; })[0].filed;
} catch (e) { out.err = String(e.stack || e); }
requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.undo && a.undo.ok && a.f1 && a.f2 === a.f1, '1 확정 풀기 · 다시 확정해도 이체 파일 기록이 남음 (다음 파일에서 꺼진 채 · 경고) ' + JSON.stringify([a.f1, a.f2]));
})();
