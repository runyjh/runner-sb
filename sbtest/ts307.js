// (S307) 이미 퇴사한 기사의 노선이 퇴사일 전 날까지 「담당 없음」으로 바뀌어 지난 미입차로 잡히던 것 (퇴사 예정일 때와 같게 날짜별로)
//  사용: node sbtest/ts307.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const l = lineOf("if (d.status !== '승인' || (wsLeft(d)"); // (S814) 퇴사 · 재직 + 퇴사예정일 = wsLeft
ok(/d\.leaveDate <= SD\.dates\[0\]\)\)\) return;/.test(l) && !/leaveDate <= tdy/.test(l), "1 보는 기간 첫날 전에 퇴사한 기사만 통째로 뺌");
const f = fnSrc("function unassignedRoutes(") || ad.slice(ad.indexOf(l) - 1500, ad.indexOf(l) + 1200);
ok(/SD\.dates\.forEach\(\(dt\) => \{ if \(drvGone\(d, dt\)\) return;/.test(f), "2 나머지는 날짜마다: 퇴사일 다음 날부터만 담당 없음");
try {
const skip0 = new Function("wsLeft", "d", "SD", "return " + l.slice(l.indexOf("if (") + 4, l.indexOf(") return;")) + ";"), skip = (d, SD) => skip0((x) => !!x && (x.workStatus === "퇴사" || !!x.leavePlan), d, SD);
ok(skip({ status: "승인", workStatus: "퇴사", leaveDate: "2026-11-26" }, { dates: ["2026-11-22"] }) === false, "3 11/26부터 빠지는 기사 · 11/22부터 보는 화면 → 담당 계산에 들어감");
ok(skip({ status: "승인", workStatus: "퇴사", leaveDate: "2026-11-20" }, { dates: ["2026-11-22"] }) === true && skip({ status: "승인", workStatus: "퇴사", leaveDate: "" }, { dates: ["2026-11-22"] }) === true, "4 기간 전에 퇴사 · 퇴사일 모름은 예전처럼 뺌");
} catch (e) { ok(false, "3 · 4 날짜 기준 판정 (" + e.message + ")"); }
END();
