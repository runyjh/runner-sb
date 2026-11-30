// (S314) 기사스케줄: 칸을 고친 뒤 다른 기간으로 옮겨 Ctrl+Z → 「그 사이 다른 곳에서 바뀐 칸」이라고 틀리게 알리고 되돌리기 기억도 사라지던 것
//  사용: node sbtest/ts314.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const src = fnSrc("function undoPick(u, dates, get)");
ok(!!src, "1 되돌리기 묶음을 가르는 함수가 있음");
if (!src) END();
const pick = new Function(src + "\n return undoPick;")();
const u = [{ row: "D1", date: "2026-12-10", value: "출근", after: "휴무" }];
const a = pick(u, ["2026-12-20", "2026-12-21"], () => "");
ok(a.wait === "12/10" && !a.ok.length && !a.skip, "2 보는 기간 밖의 칸: 되돌리지 않고 그 날짜를 알려 줌 (다른 곳에서 바뀐 칸으로 세지 않음)");
const b = pick(u, ["2026-12-10"], () => "휴무");
ok(!b.wait && b.ok.length === 1 && !b.skip, "3 보는 기간 안 · 내가 넣은 값 그대로: 되돌림");
const c = pick(u, ["2026-12-10"], () => "휴가");
ok(!c.wait && !c.ok.length && c.skip === 1, "4 그새 다른 곳에서 바뀐 칸은 예전처럼 건너뜀 (S118)");
const kz = ad.slice(ad.indexOf("const u = sUndo.pop();"), ad.indexOf("const u = sUndo.pop();") + 900);
ok(/r\.wait\) \{ sUndo\.push\(u\);/.test(kz), "5 기간 밖이면 되돌리기 기억을 버리지 않고 다시 넣어 둠");
ok(/undoPick\(u, SD\.dates, sget\)/.test(kz), "6 Ctrl+Z 가 이 함수를 씀");
END();
