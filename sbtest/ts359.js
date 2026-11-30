// (S359) 올인원 참고 이미지 올리기: 노선 칩을 골라 둔 채 올리면 고르기 칸은 「캠프 공통」인데 그 노선 사진으로 저장되고, 「캠프 공통」을 골라도 못 바꾸던 것
//  사용: node sbtest/ts359.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ad = rd("Admin.html");
ok(/iaFiles\.push\(Object\.assign\(c, \{ desc: '', name: f\.name, route: RT\.imgF && RT\.imgF !== '\*' \? RT\.imgF : '' \}\)\)/.test(ad), "1 보고 있던 노선을 고르기 칸에 미리 골라 둠");
ok(/api\('adm_campImageAdd', camp, \{[^}]*route: x\.route \|\| '' \}\)/.test(ad), "2 올릴 때는 고르기 칸 값 그대로 (빈 값 = 캠프 공통)");
ok(!/route: x\.route \|\| \(RT\.imgF/.test(ad), "3 빈 값을 보고 있던 노선으로 바꿔 넣지 않음");
ok(/iaFiles\[\+t\.dataset\.iart\]\.route = t\.value/.test(ad) && /x\.route === c \? ' selected'/.test(ad), "4 고르기 칸이 값을 보여 주고 바꿈");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
