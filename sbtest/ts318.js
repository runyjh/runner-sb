// (S318) 기사스케줄 글자: 이름 뒤에 띄어 붙인 조사(「○○ 가」 · 「"…" 을」 · 「」 는) 와 「D1 만 뜀」
//  사용: node sbtest/ts318.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
ok(!ad.includes("' 가 기간으로 맡은 노선입니다") && ad.includes("' 용차가 기간으로 맡은 노선입니다"), "1 「○○ 가 기간으로 맡은」 → 「○○ 용차가 기간으로 맡은」");
ok(!ad.includes("'\" 을 비울까요?'") && ad.includes("' 칸(' + now + ')을 비울까요?'"), "2 「칸 \"…\" 을 비울까요」 → 「칸(…)을 비울까요」");
ok(!ad.includes("' 만 뜀'") && ad.includes("'만 뜀'"), "3 「D1 만 뜀」 → 「D1만 뜀」");
ok(!ad.includes("'용차 ' + yg.vendor + ' 가 '") && ad.includes("yg.vendor + ' 용차가 '"), "4 「용차 ○○ 가」 → 「○○ 용차가」");
ok(!ad.includes("'」 는 용차업체 목록에") && ad.includes("'」 업체는 용차업체 목록에"), "5 「○○」 는 → 「○○」 업체는");
END();
