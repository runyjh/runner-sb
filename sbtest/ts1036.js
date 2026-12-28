// (S1036) 어드민 업로드 창: 표가 없는 탭(올린 뒤 바뀜 · 올린 기록 · 빈 중복)에 앞 탭의 표 도구줄(찾기 · ⬇ 엑셀 · N줄)이 남아, [⬇ 엑셀]이 앞 탭 표를 내려받던 것
//  사용: node sbtest/ts1036.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const A = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const m = A.match(/function upBarOff\(\) \{[^\n]*\}\n/);
ok(!!m, "1 도구줄을 치우는 도우미가 있음");
const mk = (hasBar, hasTable) => { const st = { removed: 0 }; const bar = { classList: { contains: (c) => hasBar && c === "tkbar" }, remove: () => { st.removed++; } }; const wrap = { previousElementSibling: bar, querySelector: (q) => (q === "table" && hasTable ? {} : null) }; return { st, $: (q) => (q === "#upWrap" ? wrap : null) }; };
const run = (hasBar, hasTable) => { const B = mk(hasBar, hasTable); if (m) new Function("$", m[0] + "upBarOff();")(B.$); return B.st.removed; };
ok(run(true, false) === 1, "2 표가 없으면 남은 도구줄을 치움");
ok(run(true, true) === 0, "3 표가 있으면 도구줄은 그대로");
ok(run(false, false) === 0, "4 도구줄이 아닌 앞 요소(안내 줄)는 건드리지 않음");
const body = (name, next) => { const i = A.indexOf("function " + name + "() {"), j = A.indexOf("function " + next, i); return i < 0 || j < 0 ? "" : A.slice(i, j); };
ok(/upBarOff\(\);\n  \}\n\s*$/.test(body("upRenderChg", "upRenderLog")), "5 「올린 뒤 바뀜」 탭을 그린 뒤 치움");
ok(/upBarOff\(\);\n  \}\n\s*$/.test(body("upRenderLog", "upSnapShow")), "6 「올린 기록」 탭을 그린 뒤 치움");
ok(/if \(!rows\.length\) \{[^\n]*upBarOff\(\); return; \}/.test(body("upRender", "upCopy") || A.slice(A.indexOf("function upRender() {"), A.indexOf("function upRender() {") + 6000)), "7 줄이 없는 탭(빈 중복 · 미입차)도 치움");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
