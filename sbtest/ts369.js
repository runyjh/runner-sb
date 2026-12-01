// (S369) 올인원 산재/고용 입직신고 일괄: 기사 ID 없는 줄만 고르면 「0명을 … 바꿀까요?」를 먼저 묻던 것 · 연결이 끊기면 고르기 칸이 새 값으로 남던 것
//  사용: node sbtest/ts369.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const n = ad.split("명을 ' + (v === '완료' ? '입직신고 완료(오늘 날짜)로'").length - 1;
const g = ad.split("if (!ids.length) return toast('기사를 골라 주세요.'); if (!confirm(ids.length + '명을 '").length - 1;
ok(n === 2 && g === 2, "일괄 두 곳 모두 0명이면 묻지 않고 안내 (" + g + " / " + n + ")");
(async () => {
  const src = fnSrc(ad, "function irEnrSave(ids, val)");
  for (const mode of ["ok", "no", "cut"]) {
    let re = 0; const toasts = [];
    const api = () => mode === "cut" ? Promise.reject(new Error("net")) : Promise.resolve(mode === "ok" ? { ok: true, n: 1, value: "완료", date: "2026-12-01" } : { ok: false, msg: "거절" });
    const f = new Function("api", "toast", "renderInsRep", "IR", "IY", src + "; return irEnrSave;")(api, (m) => toasts.push(m), () => { re++; }, { rows: [{ driverId: "a" }] }, {});
    try { await f(["a"], "완료"); } catch (e) { /* 무시 */ }
    await new Promise((r) => setTimeout(r, 10));
    ok(re === 1, (mode === "ok" ? "저장됨" : mode === "no" ? "거절" : "끊김") + ": 표를 다시 그림(고르기 칸 = 저장된 값) — " + re + "번");
  }
  done();
})();
