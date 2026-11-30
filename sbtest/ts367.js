// (S367) 올인원 연간 보기 「집계 시작월」: 저장되기 전에 「바꿨습니다」가 뜨고, 실패해도 고르기 칸이 새 값으로 남던 것
//  사용: node sbtest/ts367.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const line = (id) => { const a = ad.indexOf("$('" + id + "').addEventListener('change'"); return ad.slice(a, ad.indexOf("\n", a)); };
(async () => {
  for (const [nm, lf, V, sel, rows] of [["계산서", "loadEinvYear", "EY", "#eyFrom", "#eyRows"], ["산재/고용", "loadInsYear", "IY", "#iyFrom", "#iyRows"]]) {
    const src = [fnSrc(ad, "function yrFail(sel, has)"), fnSrc(ad, "function yrFromBack(S, sel)"), fnSrc(ad, "function " + lf + "(year, from)")].join("\n");
    for (const mode of ["ok", "no", "cut"]) {
      const els = {}, toasts = []; const $ = (s) => els[s] || (els[s] = { innerHTML: "", value: "", addEventListener(t, f) { this.on = f; } });
      const api = {}; api.apply = () => mode === "cut" ? Promise.reject(new Error("net")) : Promise.resolve(mode === "ok" ? { ok: true, year: "2026", years: ["2026"], months: ["2026-01", "2026-06"], from: "2026-06" } : { ok: false, msg: "거절" });
      const S = { seq: 0, info: { from: "2026-01" }, year: "2026", keep: new Set() };
      new Function("$", "api", V, "toast", "esc", "dMon", "renderEinvYear", "renderInsYear", "irNm", src + "\n" + line(sel))($, api, S, (m) => toasts.push(m), String, String, () => {}, () => {}, String);
      $(sel).value = "2026-06"; $(sel).on({ target: $(sel) });
      const early = toasts.filter((t) => /바꿨습니다/.test(t)).length; await new Promise((r) => setTimeout(r, 20));
      const said = toasts.filter((t) => /바꿨습니다/.test(t)).length;
      if (mode === "ok") ok(early === 0 && said === 1, nm + ": 저장된 뒤에 「바꿨습니다」");
      else ok(said === 0 && $(sel).value === "2026-01", nm + (mode === "no" ? ": 거절" : ": 끊김") + "이면 「바꿨습니다」가 안 뜨고 칸이 저장된 값으로");
    }
  }
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
