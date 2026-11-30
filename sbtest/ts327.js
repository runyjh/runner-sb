// (S327) 올인원 이슈 관리: 물량조율 이슈를 고칠 때 뺀 물량 단추 · 미리보기를 이미 줄어든 칸(401A)이 아니라 기본노선(401AB)에서 고르게 — 예전: 뺀 노선 401B 단추가 안 보임
//  사용: node sbtest/ts327.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const line = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const between = (a, b) => { const i = ad.indexOf(a); if (i < 0) return ""; const j = ad.indexOf(b, i); return j < 0 ? "" : ad.slice(i, j); };
const BASE = [line("const IS_ROTS = "), fnSrc("function isExpand(csv)"), line("const isNormRot = "), fnSrc("function isUnits(text, defRots)"), fnSrc("function groupRoutes(t)")].join("\n");
const d = { id: "A", campId: "C1", baseRoute: "401AB" };
const run = (cur, cell, date) => {
  try {
    const f = new Function("IS", "$", "isCampRots", BASE + "\n" + line("const isFixedBase = ") + "\n" + fnSrc("function isEditOwnCut(d, c)") + "\n" + fnSrc("function isSrcRoute(d)") + "\n return isSrcRoute;");
    return f({ cur: cur, cellNow: cell }, () => ({ value: date || "2026-12-02" }), () => ["D1", "D2"])(d);
  } catch (e) { return "ERR " + e.message; }
};
const iss = (o) => Object.assign({ id: "I1", driverId: "A", date: "2026-12-02", end: "2026-12-02", result: "물량조율", link: "Y" }, o);
ok(run(iss({ cut: "401B" }), "401A") === "401AB", "1 노선 401B 를 뺀 이슈를 고칠 때: 기본노선 401AB 기준 (예전: 401A → 401B 단추가 없음) → " + run(iss({ cut: "401B" }), "401A"));
ok(run(iss({ cut: "D2" }), "401AB (D1)") === "401AB", "2 회전 D2 를 뺀 이슈를 고칠 때: 기본노선 기준 → " + run(iss({ cut: "D2" }), "401AB (D1)"));
ok(run(null, "401A") === "401A", "3 새로 등록할 때는 그날 칸 기준 그대로");
ok(run(iss({ cut: "D2" }), "401A (D1)") === "401A (D1)", "4 원래 칸이 기본노선이 아니던 날(401A 에서 D2 를 뺌)은 지금 칸 기준 그대로");
ok(run(iss({ cut: "401B" }), "401A", "2026-12-05") === "401A", "5 이슈 기간 밖 날짜를 고르면 그날 칸 기준");
ok(run(iss({ cut: "401B", result: "미입차" }), "미입차") === "401AB", "6 미입차 이슈는 예전처럼 기본노선");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
