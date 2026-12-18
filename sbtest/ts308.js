// (S308) 퇴사일 이후 · 휴직 중인 빈칸: 더블클릭만 막고(묻고) 오른쪽 누르기 · 휴대폰 · 여러 칸 창은 그냥 저장되던 것
//  사용: node sbtest/ts308.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const g = fnSrc("function goneOk(r, dt) {"), ce = fnSrc("function ceOpen(r, dt, force) {"), oe = fnSrc("function openEdit(initial) {"), at = fnSrc("function ceOpenAt(ri, ci) {");
ok(/휴직 중입니다/.test(g) && /퇴사 후 근무로 적을까요/.test(g) && /return true;\s*\}$/.test(g), "1 확인을 한 함수로 (휴직은 막고 퇴사자는 한 번 물음)");
ok(/^function ceOpen\(r, dt, force\) \{\s*if \(!force && !goneOk\(r, dt\)\) return;/.test(ce), "2 칸 입력 창을 여는 모든 길(오른쪽 누르기 · 휴대폰)이 같은 확인을 거침");
ok(/if \(initial != null && !goneOk\(r, dt\)\) return;/.test(oe) && /return ceOpenAt\(sAct\.r, sAct\.c\)/.test(oe), "3 더블클릭은 한 번만 물음 (창 쪽에서) · 바로 치기는 그 자리에서");
ok(/!\(drvGone\(x\.d, SD\.dates\[b\]\) && !sget\(x\.row, SD\.dates\[b\]\)\)/.test(at), "4 여러 칸 창: 퇴사 후 · 휴직 빈칸은 빼고 적용");
try {
let asked = 0, msg = "";
const fn = new Function("drvGone", "sget", "toast", "confirm", "wsLeft", g + " return goneOk;")((d) => true, () => "", (m) => { msg = m; }, () => { asked++; return false; }, (x) => !!x && (x.workStatus === "퇴사" || !!x.leavePlan));
ok(fn({ kind: "d", row: "D1", d: { name: "가", workStatus: "휴직" } }, "2026-12-01") === false && /휴직/.test(msg) && asked === 0, "5 휴직 → 막음");
ok(fn({ kind: "d", row: "D1", d: { name: "가", workStatus: "퇴사" } }, "2026-12-01") === false && asked === 1, "6 퇴사 후 → 묻고, 아니오면 안 엶");
ok(fn({ kind: "n", row: "NOTE1" }, "2026-12-01") === true, "7 기사 줄이 아니면 그대로");
} catch (e) { ok(false, "5~7 확인 함수 돌려 보기 (" + e.message + ")"); }
END();
