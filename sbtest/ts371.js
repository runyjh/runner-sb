// (S371) 올인원: 연결이 끊겨 저장이 안 됐는데 화면은 바뀐 채 남던 것 — 정산 아이디 관리의 「기사 연결」 · 「용차업체 지정」 고르기 칸, 계정관리 분류 이름 칸 (서버가 거절했을 때는 원래대로 돌렸음)
//  사용: node sbtest/ts371.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const a = lineOf("toast('연결했습니다. 정산을 다시 계산합니다.')"), b = lineOf("toast(name + ' 아이디로 지정했습니다.')");
ok(/if \(!r\.ok\) \{ el\.value = ''; return toast\(r\.msg\); \}/.test(a) && /\.catch\(\(\) => \{ el\.value = ''; \}\)/.test(a), "기사 연결: 끊겨도 거절 때처럼 칸을 비움");
ok(/if \(!r\.ok\) \{ el\.value = ''; return toast\(r\.msg\); \}/.test(b) && /\.catch\(\(\) => \{ el\.value = ''; \}\)/.test(b), "용차업체 지정: 끊겨도 거절 때처럼 칸을 비움");
(async () => {
  const src = fnSrc(ad, "function catOp(op");
  ok(src.length > 100, "catOp 를 찾음");
  for (const mode of ["no", "cut"]) {
    let re = 0;
    const api = () => mode === "cut" ? Promise.reject(new Error("net")) : Promise.resolve({ ok: false, msg: "거절" });
    try { const f = new Function("api", "toast", "renderCatList", "AC", "acCat", "loadAccounts", "acFill", "renderAccounts", src + "; return catOp;")(api, () => {}, () => { re++; }, { categories: [] }, "전체", () => {}, () => {}, () => {}); await f({ action: "rename", name: "가", newName: "나" }); } catch (e) { /* 무시 */ }
    await new Promise((r) => setTimeout(r, 10));
    ok(re === 1, "분류 이름 바꾸기 " + (mode === "no" ? "거절" : "끊김") + ": 목록을 다시 그려 저장된 이름으로 — " + re + "번");
  }
  done();
})();
