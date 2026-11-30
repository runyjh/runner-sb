// (S365) 글자(올인원): 「입직신고 완료(오늘 날짜)으로」 → 「…로」 · 허위배송 탭 안내 글을 지금 동작(S116: 혼자 탄 기사에게 · 여러 건은 묶어)과 기사앱 메뉴 이름(「내 노선 허위 배송완료」)에 맞춤
//  사용: node sbtest/ts365.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const ad = rd("Admin.html"), ix = rd("Index.html"), fk = rd("FakeDel.gs");
ok(!/\(오늘 날짜\)' : '입직신고 대상'\) \+ '으로/.test(ad) && ad.split("'입직신고 완료(오늘 날짜)로' : '입직신고 대상으로'").length === 3, "1 「완료(오늘 날짜)로 / 대상으로 바꿀까요?」 두 곳");
ok(!/내 라우트 허위 배송완료/.test(ad) && /「내 노선 허위 배송완료」/.test(ad) && /내 노선 허위 배송완료/.test(ix), "2 기사앱 메뉴 이름과 같게");
ok(!/그날 탄 기사에게 건마다 알림/.test(ad) && /혼자 탄 기사에게 \(여러 건은 한 번에 묶어\) 알림/.test(ad), "3 의심 건 알림 설명");
ok(/cand\.length === 1 \? cand\[0\] : null/.test(fk) && /xs\.length === 1 \? xs\[0\]/.test(fk), "4 서버 동작이 그 설명과 같음 (혼자 탄 날만 · 한 기사 여러 건은 하나로)");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
