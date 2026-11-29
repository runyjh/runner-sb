// (S303) 업무스케줄에서 추가 · 고침 · 삭제한 메모가 홈 · 대시보드 「오늘 업무」에 바로 안 보이던 것 (완료 · 댓글 때만 새로 받았음)
//  사용: node sbtest/ts303.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const a = ad.indexOf("api('adm_memoSave', { date: date, time: time"), add = ad.slice(a, ad.indexOf(".finally", a));
ok((add.match(/HM\.at = 0; DSB\.memos = null/g) || []).length >= 2, "1 메모 추가(보통 · 반복/항상 보기) 뒤 홈 기억을 비움");
const d = ad.indexOf("api('adm_memoDelete', id)"), del = ad.slice(d, ad.indexOf(".catch", d));
ok(/HM\.at = 0; DSB\.memos = null/.test(del), "2 메모 삭제 뒤 홈 기억을 비움");
const e = ad.indexOf("api('adm_memoSave', { id: m.base || id"), ed = ad.slice(e, ad.indexOf(".catch", e));
ok(/HM\.at = 0; DSB\.memos = null/.test(ed), "3 메모 고침 뒤 홈 기억을 비움");
ok(!/if \(!r\.ok\) [^\n]*HM\.at = 0/.test(add + del + ed.replace(/\{ toast\(r\.msg\)[^}]*\}/, "")), "4 실패했을 때는 비우지 않음");
END();
