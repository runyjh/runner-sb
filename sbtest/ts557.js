// S557 (대표 결정 12-05): 기사앱 피크 예상 물량 — 사무실이 아직 칸을 안 적은 「예정」 날에도 예정 노선으로 물량을 보여 주고 「예정 노선 기준」이라고 적음
//   예전: 달력에 🔥 와 예정 노선(점선)은 보이는데 물량 상자는 칸을 적은 날에만 · 홈 띠도 물량 없이 「예상 물량이 올라왔습니다」
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const src = F.read(root, 'Index.html'), ok = F.report();
const a = F.fnSrc(src, '  function peakOfDay(r, d) {'), b = F.fnSrc(src, '  function peakBox(r, d) {');
ok(!!a && !!b, '피크 물량 코드를 찾음');
if (!a || !b) ok.end();
const mk = (plan) => { const base = { PEAK: { q: { '2026-12-10': { '군포1|200A': 310, '군포1|201A': 150 }, '2026-12-11': { '군포1|200A': 280 } }, avg: { '군포1|200A': 250 } },
  schOwn: (v) => v, schIdsOf: () => [], schParse: (p, br) => ({ camp: '', codes: [p === '출근' ? br : p].filter(Boolean) }), brAt: () => '200A', cpAt: () => '군포1', escH: (v) => String(v),
  peakPct: () => '', planOf: (r, d) => (plan[d] ? { v: plan[d], k: 'p' } : null) };
  F.run(a + ';' + b + '; scope.pod = peakOfDay; scope.pbox = peakBox;', base); return base; };
let x = mk({ '2026-12-10': '출근' }), r = { cells: {}, pumasi: {}, camp: '군포1' };
let L = x.pod(r, '2026-12-10');
ok(L.length === 1 && L[0].code === '200A' && L[0].qty === 310, '예정 날(칸 없음 · 예정 「출근」): 내 예정 노선의 물량이 나옴 — ' + JSON.stringify(L));
ok(L.plan === true, '예정 노선으로 센 것이라고 표시됨');
ok(/예정 노선 기준/.test(x.pbox(r, '2026-12-10')) && /310건/.test(x.pbox(r, '2026-12-10')), '물량 상자에 「예정 노선 기준」과 물량');
x = mk({ '2026-12-10': '201A' }); L = x.pod(r, '2026-12-10');
ok(L.length === 1 && L[0].code === '201A' && L[0].qty === 150, '예정값이 다른 노선이면 그 노선 물량');
x = mk({ '2026-12-10': '휴무' }); L = x.pod(r, '2026-12-10');
ok(L.length === 0 && !/예정 노선 기준/.test(x.pbox(r, '2026-12-10')), '예정이 휴무면 물량 없음');
x = mk({}); L = x.pod(r, '2026-12-10');
ok(L.length === 0, '예정도 없으면 예전처럼 물량 없음');
x = mk({ '2026-12-11': '201A' }); r = { cells: { '2026-12-11': '출근' }, pumasi: {}, camp: '군포1' }; L = x.pod(r, '2026-12-11');
ok(L.length === 1 && L[0].code === '200A' && L[0].qty === 280 && !L.plan && !/예정 노선 기준/.test(x.pbox(r, '2026-12-11')), '사무실이 칸을 적은 날은 예전 그대로(칸 기준 · 「예정」 글 없음)');
r = { cells: { '2026-12-10': '휴무' }, pumasi: {}, camp: '군포1' }; x = mk({ '2026-12-10': '출근' }); L = x.pod(r, '2026-12-10');
ok(L.length === 0, '칸이 휴무로 적힌 날은 예정을 안 봄');
ok.end();
