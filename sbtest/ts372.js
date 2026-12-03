// (S372) 올인원 노선관리 전체 단가표 [단가 저장]: 연결이 끊겨 저장이 안 됐는데 「단가를 저장했습니다. (0줄)」이 뜨던 것 (안내만 · 금액 계산과 무관)
//  사용: node sbtest/ts372.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
(async () => {
  const a = ad.indexOf("let changed = 0, fail = '';"), b = ad.indexOf("toast(fail ? fail : '단가를 저장했습니다. (' + changed + '줄)');", a);
  ok(a > 0 && b > a, "저장 흐름을 찾음");
  const src = ad.slice(a, ad.indexOf("\n", b)) + "\n });";
  for (const mode of ["ok", "cut"]) {
    const toasts = [];
    const api = (fn, campId) => mode === "cut" && campId === "c2" ? Promise.reject(new Error("net")) : Promise.resolve({ ok: true, changed: 2, prices: [] });
    try { new Function("api", "toast", "by", "RT", "adirty", "b", "xpRenderRows", "xpSaved", src)(api, (m) => toasts.push(m), { c1: [{}], c2: [{}] }, { prices: [] }, {}, {}, () => {}, () => {}); /* (S525) xpSaved = 저장된 캠프의 고친 칸 비우기(도우미로 옮김) */ } catch (e) { ok(false, "실행 오류 " + e.message); }
    await new Promise((r) => setTimeout(r, 20));
    if (mode === "ok") ok(toasts.length === 1 && /저장했습니다\. \(4줄\)/.test(toasts[0]), "모두 저장되면 「저장했습니다 (4줄)」");
    else ok(toasts.length === 1 && !/저장했습니다/.test(toasts[0]) && /못/.test(toasts[0]), "한 캠프가 끊기면 「저장했습니다」가 아니라 못 했다는 안내 — " + toasts[0]);
  }
  done();
})();
