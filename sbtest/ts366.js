// (S366) 올인원 계산서 · 산재/고용 월별 체크: 연결이 끊겨 저장이 안 됐는데 화면에는 「발행 완료 · 신고 완료」로 남던 것 → 서버 값을 다시 읽음
//  사용: node sbtest/ts366.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
(async () => {
  for (const [nm, fn, V, ld] of [["계산서", "evSave", "EV", "loadEinv"], ["산재/고용", "irSave", "IR", "loadInsRep"]]) {
    const src = fnSrc(ad, "function " + fn + "(list)");
    for (const mode of ["cut", "no", "ok"]) {
      let loads = 0; const S = { month: "2026-11", rows: [{ acct: "A", done: true }] };
      const api = () => mode === "cut" ? Promise.reject(new Error("net")) : Promise.resolve({ ok: mode === "ok", msg: "x" });
      const f = new Function("api", V, ld, "toast", src + "\nreturn " + fn + ";")(api, S, () => { loads++; }, () => {});
      let threw = false; await f(S.rows.slice()).then(() => {}).catch(() => { threw = true; });
      if (mode === "cut") ok(loads === 1 && threw && S.rows.length === 0, nm + ": 끊기면 다시 읽음 (바꿔 둔 줄을 그대로 두지 않음 · 부른 쪽 안내는 그대로)");
      if (mode === "no") ok(loads === 1 && !threw, nm + ": 서버가 거절하면 다시 읽음 (예전대로)");
      if (mode === "ok") ok(loads === 0 && S.rows.length === 1, nm + ": 저장되면 그대로");
    }
  }
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
