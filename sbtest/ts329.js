// (S329) 올인원 이슈 등록 창: 결과를 안 골랐을 때 안내 글에 「병가」가 빠져 있던 것 (단추는 미입차 · 노쇼 · 병가 · 물량조율 네 개)
//  사용: node sbtest/ts329.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const line = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const between = (a, b) => { const i = ad.indexOf(a); if (i < 0) return ""; const j = ad.indexOf(b, i); return j < 0 ? "" : ad.slice(i, j); };
const BASE = [line("const IS_ROTS = "), fnSrc("function isExpand(csv)"), line("const isNormRot = "), fnSrc("function isUnits(text, defRots)"), fnSrc("function groupRoutes(t)")].join("\n");
const res = (ad.match(/id="isMRes">([\s\S]*?)<\/div>/) || ["", ""])[1].match(/data-res="([^"]+)"/g).map((x) => x.slice(10, -1));
ok(res.join() === "미입차,노쇼,병가,물량조율", "1 결과 단추 네 개");
const t = (ad.match(/confirm\('결과\(([^)]*)\) 없이 기록만 남길까요/) || ["", ""])[1]; // (S482) 결과 없으면 막지 않고 「기록만」 확인 — 그 안내 글의 네 가지
ok(t.split(" · ").join() === res.join(), "2 안내 글이 단추와 같은 네 가지 → " + t);
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
