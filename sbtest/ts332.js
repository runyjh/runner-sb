// (S332) 기사앱: 못 받아 왔을 때 「불러오는 중…」이 그대로 남던 세 곳 (내 정보 수정 · 공지 관리(직함자) · 일감 주기의 배차일자 고르기)
//  사용: node sbtest/ts332.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const src = fnSrc("function stuckFail(sel)");
ok(!!src, "1 stuckFail 이 있음");
if (src) {
  const run = (el) => { new Function("$", src + "\n stuckFail('#x');")(() => el); return el; };
  let e = run({ tagName: "DIV", textContent: "불러오는 중…", innerHTML: "x" }); ok(/불러오지 못했습니다/.test(e.innerHTML) && /pmempty/.test(e.innerHTML), "2 칸: 「불러오는 중…」 → 「불러오지 못했습니다」");
  e = run({ tagName: "SELECT", textContent: "불러오는 중…", innerHTML: "x" }); ok(/^<option value="">불러오지 못했습니다/.test(e.innerHTML), "3 고르기 칸: 한 줄(option)로");
  e = run({ tagName: "DIV", textContent: "이름 홍길동", innerHTML: "keep" }); ok(e.innerHTML === "keep", "4 받아 둔 내용은 그대로");
  let threw = false; try { run(null); } catch (x) { threw = true; } ok(!threw, "5 칸이 없어도 오류 없음");
}
const seg = (a, n) => { const i = ix.indexOf(a); return i < 0 ? "" : ix.slice(i, i + n); };
let s = seg("api('api_myProfile', pmTok())", 260); ok(s.split("stuckFail('#meBody')").length === 3, "6 내 정보 수정: 거절 · 끊김 둘 다");
s = fnSrc("function naLoad()"); ok(s.split("stuckFail('#naList')").length === 3, "7 공지 관리: 거절 · 끊김 둘 다");
s = fnSrc("function pmGiveMode(on, preDate)"); ok(s.split("stuckFail('#pfDaySel')").length === 3 && /if \(!PMG\) return;/.test(s), "8 일감 주기 배차일자: 거절 · 끊김 둘 다 (창을 닫은 뒤 온 응답은 그대로 버림)");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
