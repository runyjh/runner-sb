// (S310) 노선 이관 「바로 적용」이 실패하면 단추 글자가 「이관 예약」으로 바뀌던 것
//  사용: node sbtest/ts310.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const a = ad.indexOf("if (e.target.id === 'rcDo') {"), s = ad.slice(a, a + 1600);
ok((s.match(/b\.textContent = RC\.plan && RC\.plan\.applyNow \? '이관 바로 적용' : '이관 예약'/g) || []).length === 2, "1 실패 · 끊김 뒤 단추 글자를 원래대로 (바로 적용 / 예약)");
ok(!/b\.textContent = '이관 예약'/.test(s), "2 늘 「이관 예약」으로 돌리던 줄 없음");
END();
