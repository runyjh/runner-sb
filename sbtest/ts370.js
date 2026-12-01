// (S370) 올인원 휴대폰 홈: 받아 둔 스케줄을 먼저 그린 뒤 새로 받다가 연결이 끊기면 「새로 받는 중…」이 계속 남던 것
//  사용: node sbtest/ts370.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
(async () => {
  const src = fnSrc(ad, "function loadSched(start");
  ok(src.length > 500, "loadSched 를 찾음");
  const tail = src.slice(src.lastIndexOf("}).catch("));
  // 끝의 catch 만 떼어 돌림: 끊겼을 때 sStale 을 풀고 휴대폰 홈을 다시 그리는지
  const body = tail.slice(tail.indexOf("(", 3) + 1, tail.lastIndexOf(")"));
  for (const [seq, cur, want] of [[3, 3, false], [2, 3, true]]) {
    let mob = 0; const st = { sStale: true };
    try { const f = new Function("st", "seq", "sLoadSeq", "window", "let sStale = st.sStale; const h = (" + body.replace(/;\s*\/\*[^]*$/, "").replace(/\)\s*;?\s*$/, "") + "); h(); st.sStale = sStale;"); f(st, seq, cur, { __schMob: () => { mob++; } }); } catch (e) { ok(false, "실행 오류 " + e.message); }
    ok(st.sStale === want && mob === (want ? 0 : 1), (want ? "그 사이 다른 기간을 받기 시작했으면 그대로" : "끊기면 「새로 받는 중…」을 지우고 홈을 다시 그림") + " — sStale " + st.sStale + " · 다시 그림 " + mob);
  }
  done();
})();
