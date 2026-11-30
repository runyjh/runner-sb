// (S361) 기사앱 홈 [확인했습니다] 두 곳(허위 배송 안내 · 스케줄 변경): 서버가 거절하거나 끊기면 단추만 되돌아오고 아무 말이 없던 것 → 안내 글
//  사용: node sbtest/ts361.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ix = rd("Index.html");
["api('api_fakeAck'", "api('api_seenAck'"].forEach((k, n) => {
  const i = ix.indexOf(k), s = ix.slice(i, ix.indexOf("\n", i));
  ok(i > 0, (n * 3 + 1) + " " + k + " 가 있음");
  ok(s.split("toast(").length >= 3 && s.split("확인을 보내지 못했습니다").length === 3, (n * 3 + 2) + " 거절 · 끊김 둘 다 안내");
  ok(s.split("b.disabled = false").length === 3, (n * 3 + 3) + " 단추는 예전처럼 다시 누를 수 있게");
});
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
