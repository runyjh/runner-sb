// (S862) 기사앱: 품앗이 확인 창(지원 · 지원 취소 · 모집 마감 · 일감 취소 …)이 떠 있는 채 알림을 눌러 다른 일감이 열리면 창을 닫음(취소)
//   예전: 창이 남아 있어 [확인]을 누르면 새로 열린 일감에 들어감 (확인 뒤에야 지금 일감 번호를 읽음)
//  사용: node sbtest/ts862.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const idx = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Index.html');
const line = F.line(idx, /\n  function openPmDetail\(id, from\) \{[^\n]*\n/);
ok(!!line, '일감 상세 여는 코드를 찾음');
ok(/pmRun\('api_pmDecide', \[pmCurId,/.test(idx), '확인 창은 [확인] 뒤에 지금 일감 번호를 읽음 (그래서 창이 남으면 안 됨)');
function world(askOpen) {
  const D = F.dom(), clicks = []; if (!askOpen) D.$('#pmAsk').classList.add('hidden');
  D.$('#pmAskNo').click = () => { clicks.push('no'); D.$('#pmAsk').classList.add('hidden'); };
  const B = { $: D.$, menuBlocked: () => false, shown: [] }; B.show = (v) => B.shown.push(v);
  F.run('let pmCurId = "A", pmDetFrom = "";' + line + 'scope.open = openPmDetail; scope.cur = () => pmCurId;', B);
  return { B, D, clicks };
}
let w = world(true); w.B.open('B', 'alert');
ok(w.clicks.length === 1 && w.D.$('#pmAsk').classList.contains('hidden'), '확인 창이 떠 있을 때 다른 일감을 열면 창이 취소로 닫힘');
ok(w.B.cur() === 'B' && w.B.shown[0] === 'pmdetail', '새 일감 상세는 그대로 열림');
w = world(false); w.B.open('B');
ok(w.clicks.length === 0 && w.B.cur() === 'B', '확인 창이 없으면 예전 그대로');
ok.end();
