// (S402) 기사앱 홈 배번호 상자: 사무실이 「제출 완료」로 바꾼 뒤에도(서버가 sent 를 내려 줌) 허가가 날 때까지 「등기로 보내 주세요」가 계속 뜨던 것 → 「서류를 받았습니다 · 허가를 기다리는 중입니다」 · 주소 창은 저절로 안 띄움
//  사용: node sbtest/ts402.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ix = F.read(process.argv[2], "Index.html"), ok = F.report();
const src = ["function bibPaint(", "function bibOpen("].map((s) => F.fnSrc(ix, s)).join("\n") + "\n scope.bibPaint = bibPaint; scope.bibOpen = bibOpen;";
const D = F.dom(), BIBA = { items: [], labels: [] }; const base = { $: D.$, BIBA, escH: (x) => String(x), store: { get: () => "tok" } }; F.run(src, base);
BIBA.items = [{ id: "B1", step: "mail", zip: "123", addr: "주소", at: "t", sent: true }]; base.bibPaint();
ok(/받았습니다/.test(D.$("#bibBox").innerHTML) && !/등기 발송/.test(D.$("#bibBox").innerHTML), "제출 완료: 상자 글 — " + D.$("#bibBox").innerHTML);
base.bibOpen(BIBA.items[0]);
ok(/받았습니다/.test(D.$("#bibMTitle").textContent) && /허가를 기다리는/.test(D.$("#bibMBody").innerHTML) && !/주소 복사/.test(D.$("#bibMBody").innerHTML), "제출 완료: 누르면 같은 글(주소 · 등기 안내 없음)");
BIBA.items = [{ id: "B1", step: "mail", zip: "123", addr: "주소", at: "t", sent: false }]; base.bibPaint(); base.bibOpen(BIBA.items[0]);
ok(/등기 발송/.test(D.$("#bibBox").innerHTML) && /주소 복사/.test(D.$("#bibMBody").innerHTML), "아직 안 보냈으면 예전처럼 등기 안내 · 주소");
ok(/if \(open \|\| \(!PVT && !it\.sent && lsGet\(BIB_SEEN\) !== k\)\)/.test(F.fnSrc(ix, "function bibBoot(")), "제출 완료 뒤에는 창을 저절로 안 띄움(눌러야 열림)");
ok.end();
