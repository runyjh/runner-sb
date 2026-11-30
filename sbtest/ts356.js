// (S356) 기사앱 노선 정보: 연결이 끊겨 못 받아 오면 「불러오는 중…」이 그대로 남던 것 → 「불러오지 못했습니다」
//  사용: node sbtest/ts356.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const s = fnSrc(rd("Index.html"), "function riLoad()");
ok(!!s, "1 riLoad 가 있음");
const c = s.slice(s.lastIndexOf(".catch("));
ok(/netErr\(\)/.test(c) && /불러오지 못했습니다/.test(c), "2 끊겼을 때 안내 글로 바꿈");
ok(/seq === RI\.seq/.test(c) && /!RI\.cache\[campId\]/.test(c) && /불러오는 중/.test(c), "3 늦게 온 실패 · 받아 둔 내용이 있을 때는 건드리지 않음");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
