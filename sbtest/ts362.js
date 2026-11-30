// (S362) 글자(올인원): 공지 제목 예시 「11월 추석 연휴」(추석은 11월이 아님) · 다시 알림 대상이 없을 때 공지 · 스케줄 · 허위배송에도 「정산서가 없는 달입니다」가 붙던 것
//  사용: node sbtest/ts362.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ad = rd("Admin.html");
ok(!/11월 추석/.test(ad) && /placeholder="예: 추석 연휴 배송 일정 안내"/.test(ad), "1 공지 제목 예시");
const m = ad.match(/if \(!r\.target\) return toast\(([^;]+)\);/);
ok(!!m, "2 대상 없음 안내가 있음");
if (m) { const f = new Function("kind", "return " + m[1] + ";"); ok(/정산서가 없는 달/.test(f("slip")) && !/정산서/.test(f("notice")) && !/정산서/.test(f("fake")) && /지금 보낼 사람이 없습니다\./.test(f("sch")), "3 정산서일 때만 정산서 말을 붙임"); }
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
