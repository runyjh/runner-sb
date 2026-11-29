// (S305) 칸 입력 창에서 기간(보이는 날짜 밖까지)으로 저장한 뒤 Ctrl+Z 를 누르면 화면 밖 날짜의 원래 칸이 지워지던 것
//  사용: node sbtest/ts305.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const l = lineOf("const undo = (r.cells || []).map(");
ok(/SD\.dates\.includes\(u\.date\)/.test(l), "1 되돌리기 목록에는 보이는 기간의 칸만 (밖은 원래 값을 모름)");
const mk = new Function("r", "sget", "SD", l + "\n return undo;");
const u = mk({ cells: [{ row: "D1", date: "2026-12-10", value: "휴가" }, { row: "D1", date: "2026-12-13", value: "휴가" }] }, (r, d) => (d === "2026-12-10" ? "출근" : ""), { dates: ["2026-12-10"] });
ok(u.length === 1 && u[0].date === "2026-12-10" && u[0].value === "출근" && u[0].after === "휴가", "2 12/10(보임)만 되돌리기에 · 12/13(안 보임)은 빈칸으로 되돌리지 않음");
const u2 = mk({ cells: [{ row: "D1", date: "2026-12-10", value: "출근" }] }, () => "출근", { dates: ["2026-12-10"] });
ok(u2.length === 0, "3 값이 안 바뀐 칸은 예전처럼 뺌");
END();
