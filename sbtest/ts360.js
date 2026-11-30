// (S360) 올인원 확인 기록 › 허위배송: 승인이 풀린 기사의 줄까지 「미확인 N명에게 알림」에 세던 것 (서버는 승인 기사에게만 보냄 · 스케줄 변경은 이미 그렇게 셈)
//  사용: node sbtest/ts360.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ad = rd("Admin.html");
const m = ad.match(/const fk = rows\.filter\(\(r\) => r\.k === 'fake'\), fkOpen = (fk\.filter\([^;]+\));/);
ok(!!m, "1 미확인 세는 줄이 있음");
if (m) {
  const f = new Function("fk", "byId", "return " + m[1] + ";");
  const byId = new Map([["A", 1], ["B", 1]]);
  const out = f([{ d: "A" }, { d: "A", ack: "x" }, { d: "B" }, { d: "GONE" }], byId);
  ok(out.length === 2 && out.every((r) => r.d !== "GONE"), "2 승인 기사 A · B 만 미확인 (승인이 풀린 기사 줄은 뺌)");
  ok(new Set(out.map((r) => r.d)).size === 2, "3 단추의 사람 수 = 2명");
}
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
