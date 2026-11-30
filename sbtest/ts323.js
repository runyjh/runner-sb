// (S323) 기사앱 글자: 「이날」 3곳 → 「이 날」 (기사앱 22곳이 「이 날」)
//  사용: node sbtest/ts323.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const body = ix.split("\n").filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join("\n").replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
ok(!/['">]\s*(🚚|🆔)?\s*이날/.test(body), "1 화면 글자에 「이날」이 남지 않음");
ok(/>이 날은 입차 캠프가 없습니다\./.test(ix) && /🚚 이 날 입차 캠프 <b>/.test(ix) && /🆔 이 날은 <b>/.test(ix), "2 세 곳 모두 「이 날」");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
