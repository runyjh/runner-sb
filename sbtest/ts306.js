// (S306) 다른 메뉴에 갔다가 기사스케줄로 돌아오면 보던 주가 아니라 이번 주로 튀거나, 다른 주 자료가 이번 주 자리에 기억되던 것
//  사용: node sbtest/ts306.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const f = fnSrc("function loadSched(start) {");
const a = f.indexOf("if (!start && sMode !== 'month' && SD.start) start = SD.start;"), b = f.indexOf("const sk = scKey(start)");
ok(a > 0 && b > a, "1 날짜 없이 부르면 보던 주로 (기억 열쇠를 만들기 전에)");
ok(/api\('adm_schWeek', start \|\| SD\.start \|\| ''\)/.test(ad), "2 서버에 보내는 주와 같은 기준");
ok(/if \(!SD\.dates\.length && !start\)/.test(f), "3 처음 열 때(보던 주 없음)는 예전대로");
END();
