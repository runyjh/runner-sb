// (S480) 올인원 정산관리 › 입금확인: 「미입금만」(기본)으로 볼 때 입금 칸을 체크하면 그 줄이 바로 사라지고 아래 줄이 그 자리로 올라와,
//  같은 자리의 다음 누름(두 번 누름)이 다른 기사를 입금 완료로 만들던 것 → 방금 체크한 줄은 새로 받거나 「미입금만」을 다시 누를 때까지 표에 남김
//  사용: node sbtest/ts480.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const m = /\n {4}const list = P\.list\.filter\(\(x\) => ([^\n]*?)\)\.slice\(\)\.sort\(/.exec(A);
const h = /\n {4}if \(c\) ([^\n]*)\n {4}\(c \? PQ\.send\('pay:'/.exec(A);
ok(m && h, '0 입금확인 표의 줄 고르기 · 체크 처리 줄을 찾음');
if (m && h) {
  try {
    const STX = {};
    const T = new Function('STX', 'return { vis: (P, only) => P.list.filter((x) => ' + m[1] + ').map((x) => x.id), hit: (c, id, renderPay) => { if (c) ' + h[1] + ' } };')(STX);
    const P = { list: [{ id: 'a', checked: false }, { id: 'b', checked: false }, { id: 'c', checked: true }] };
    ok(T.vis(P, true).join() === 'a,b', '1 「미입금만」: 처음에는 미입금 줄만 — ' + T.vis(P, true).join());
    let drawn = 0; P.list[0].checked = true; T.hit({ checked: true }, 'a', () => { drawn++; });
    ok(drawn === 1 && T.vis(P, true).join() === 'a,b', '2 방금 체크한 줄은 그 자리에 남음(아래 줄이 올라오지 않음) — ' + T.vis(P, true).join());
    ok(T.vis(P, false).join() === 'a,b,c', '3 「미입금만」을 끄면 전부');
    STX.payKeep = new Set();
    ok(T.vis(P, true).join() === 'b', '4 새로 받거나 「미입금만」을 다시 누르면(비움) 미입금 줄만 — ' + T.vis(P, true).join());
  } catch (e) { ok(false, '조각을 돌리지 못함 — ' + e); }
  ok(/function loadPay\(\) \{\n {4}STX\.payKeep = new Set\(\);/.test(A), '5 새로 받을 때 비움');
  ok(/\$\('#payOnlyLeft'\)\.addEventListener\('change', \(\) => \{ STX\.payKeep = new Set\(\); renderPay\(\); \}\);/.test(A), '6 「미입금만」을 누르면 비움');
}
ok.end();
