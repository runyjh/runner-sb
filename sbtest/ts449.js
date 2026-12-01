// (S449) 정산관리 표 편집기 검색: 검색어를 지우면 줄은 다 보이는데 줄 수 글이 「검색 1줄 / 전체 2줄」로 남던 것 → 검색어가 없으면 처음 글(「… N줄」)로 되돌림
//  사용: node sbtest/ts449.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const src = D.fnSrc(A, '  function edFilter(');
const tr = (txt) => ({ classList: { contains: () => false }, style: {}, textContent: txt, querySelectorAll: () => [] });
const cnt = { textContent: '2026년 11월 정산 · 2줄', dataset: {} }, rows = [tr('기사0 유니폼'), tr('기사1 팀장수당')];
const STX = { edQ: '', edRows: [{}, {}] };
const base = { STX, $: (s) => (s === '#edCnt' ? cnt : null), $$: () => rows };
D.run(src + '; scope.edFilter = edFilter;', base);
base.edFilter(); ok(cnt.textContent === '2026년 11월 정산 · 2줄', '1 검색어 없음: 처음 글 그대로');
STX.edQ = '유니폼'; base.edFilter(); ok(cnt.textContent === '검색 1줄 / 전체 2줄' && rows[1].style.display === 'none', '2 검색: 「검색 1줄 / 전체 2줄」 · 안 맞는 줄 숨김');
STX.edQ = ''; base.edFilter(); ok(cnt.textContent === '2026년 11월 정산 · 2줄' && rows[1].style.display === '', '3 검색어를 지우면 줄이 다 보이고 글도 처음 글로 — ' + cnt.textContent);
ok.end();
