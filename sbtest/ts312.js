// (S312) 기사앱 내 캠프 「근무 N명」: 한 기사가 코드별 품앗이 여러 건을 받으면 사람 수가 일감 수만큼 늘던 것
//  사용: node sbtest/ts312.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const l = lineOf("const pmMore = (C, dd) =>", ix);
ok(/new Set\(/.test(l) && /\.map\(\(j\) => String\(j\.toId\)\)\)\.size/.test(l), "1 일감 수가 아니라 받은 기사 수");
const pmMore = new Function("onDay", "pmDay", "isWork", l + "\n return pmMore;")(() => [{ id: "A", cells: { d: "휴무" } }], () => [{ toId: "A" }, { toId: "A" }, { toId: "A" }, { toId: "B" }], (v) => v === "출근");
ok(pmMore({}, "d") === 2, "2 A가 3건 · B가 1건 → 2명 (예전 4)");
END();
