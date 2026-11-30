// (S328) 올인원 이슈 관리: 이슈를 고칠 때 기사를 바꿔 저장하면 새 기사 칸만 바뀌고 예전 기사 칸은 이슈 값(미입차 등)으로 남던 것 → 고칠 때는 기사 고르기를 잠금
//  사용: node sbtest/ts328.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const line = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const between = (a, b) => { const i = ad.indexOf(a); if (i < 0) return ""; const j = ad.indexOf(b, i); return j < 0 ? "" : ad.slice(i, j); };
const BASE = [line("const IS_ROTS = "), fnSrc("function isExpand(csv)"), line("const isNormRot = "), fnSrc("function isUnits(text, defRots)"), fnSrc("function groupRoutes(t)")].join("\n");
const src = fnSrc("function isOpen(x, preset)");
const m = /\$\('#isMDrv'\)\.value = x \? x\.driverId[^\n]*\n([^\n]*\n)?\s*\$\('#isMDrv'\)\.disabled = !!x;/.test(src);
ok(!!src, "1 이슈 등록 · 수정 창을 여는 함수가 있음");
ok(m, "2 고칠 때(x 있음)는 기사 고르기를 잠그고 새로 등록할 때는 풂");
// 실제로 돌려 봄: 잠금 줄만 떼어 실행
const ln = (src.match(/\$\('#isMDrv'\)\.disabled = !!x;[^\n]*/) || [""])[0];
const el = { disabled: null, title: null }; const go = (x) => { new Function("$", "x", ln)(() => el, x); return el.disabled; };
ok(ln && go({ id: "I1" }) === true && /지우고 새로 등록/.test(el.title || ""), "3 수정: 잠김 + 까닭 안내");
ok(ln && go(null) === false && el.title === "", "4 새 등록: 풀림");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
