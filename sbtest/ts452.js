// (S452) 정산관리 표 편집기: 마감된 달(읽기 전용)의 표는 본문에 「줄 지우기」 칸이 없는데 머리글에는 빈 칸이 하나 더 그려져 머리글이 한 칸 많던 것 → 머리글도 같은 조건
//  사용: node sbtest/ts452.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const src = D.fnSrc(A, '  function renderEditor(');
const draw = (closed) => {
  const ed = { innerHTML: '' };
  const T = { name: 'expense', month: '2026-11', closed, cols: [{ k: 'date', label: '날짜', t: 'text' }, { k: 'amt', label: '금액', t: 'num' }], rows: [] };
  const base = { STX: { table: T, edRows: [{ date: '2026-11-03', amt: '1000' }], month: '2026-11', edQ: '' }, $: (s) => (s === '#stEditor' ? ed : null), $$: () => [],
    esc: (v) => String(v == null ? '' : v), wn: (n) => String(n), ymTitle: (m) => m, pnlNum: (v) => Number(v) || 0, pnlSplit: (a) => [Number(a) || 0, 0], pnlActive: () => true, edFilter: () => {} };
  try { D.run(src + '; renderEditor();', base); } catch (e) { console.log('오류 ' + e.message); }
  const h = (ed.innerHTML.match(/<thead>.*?<\/thead>/) || [''])[0], b = (ed.innerHTML.match(/<tr data-ri="0">.*?<\/tr>/) || [''])[0];
  return { th: (h.match(/<th[ >]/g) || []).length, td: (b.match(/<td/g) || []).length };
};
const o = draw(false), c = draw(true);
ok(o.th > 0 && o.th === o.td, '1 안 마감한 달: 머리글 칸 수 = 본문 칸 수 (' + o.th + ' / ' + o.td + ')');
ok(c.th > 0 && c.th === c.td, '2 마감한 달: 머리글 칸 수 = 본문 칸 수 (' + c.th + ' / ' + c.td + ')');
ok(o.th === c.th + 1, '3 마감한 달은 지우기 칸만 없음');
ok.end();
