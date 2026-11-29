// (S311) 기사앱 내 캠프: 다른 캠프 소속 기사의 「출근, 강서1 527B」 칸에서 출근 쪽 노선에 보는 사람 캠프 이름이 붙던 것
//  사용: node sbtest/ts311.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
ok(/q\.camp \|\| \(x\.guest && x\.homeCamp \? x\.homeCamp : D\.camp\)/.test(ix), "1 손님 기사의 출근 쪽은 그 기사 소속 캠프 이름");
ok(!/\(q\.camp \|\| D\.camp\) \+ ' ' \+ \(q\.routes \|\| q\.raw\)/.test(ix), "2 늘 보는 캠프 이름을 붙이던 줄 없음");
const lab = (q, x, D) => (q.camp || (x.guest && x.homeCamp ? x.homeCamp : D.camp)) + " " + (q.routes || q.raw);
ok(lab({ camp: "", routes: "212AB" }, { guest: 1, homeCamp: "안양1" }, { camp: "강서1" }) === "안양1 212AB" && lab({ camp: "", routes: "212AB" }, {}, { camp: "강서1" }) === "강서1 212AB", "3 손님 = 소속 캠프 · 우리 캠프 기사 = 그대로");
END();
