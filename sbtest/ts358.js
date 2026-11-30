// (S358) 기사앱 노선 정보: 내 글 [수정] 뒤 ① 그 글을 지우면 고치기 상태가 남아 다음 글이 「글을 찾을 수 없습니다」로 막힘 ② 노선 칩을 누르면 옛 글 사진이 새 글 칸에 남음
//  사용: node sbtest/ts358.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ix = rd("Index.html");
ok(/if \(f\) \{ if \(RI\.edit\) RI\.ph = \[\]; RI\.f = f\.dataset\.rif; RI\.edit = '';/.test(ix), "1 칩을 누르면 고치던 글의 사진을 비움 (새 글에 붙이던 사진은 그대로)");
const i = ix.indexOf("api('api_routeNoteDel'"); const d = ix.slice(i, i + 420);
ok(/if \(RI\.edit === id\) \{ RI\.edit = ''; RI\.ph = \[\]; \}/.test(d), "2 고치던 글을 지우면 고치기 상태를 풂");
const p = fnSrc(ix, "function riPaint()");
const a = p.indexOf("!r.notes.some((n) => n.id === RI.edit)"), b = p.indexOf("const ed = RI.edit ?");
ok(a > 0 && b > a, "3 그릴 때: 고치던 글이 목록에 없으면(사무실이 지움) 고치기 상태를 풂");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
