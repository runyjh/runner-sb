// (S1072) 기사앱 비밀번호 찾기: 본인 확인 뒤 나갔다 다시 들어오면 「새 비밀번호」 단계와 적어 둔 아이디 · 계좌가 그대로 남던 것 → 들어올 때마다 1단계부터
//  사용: node sbtest/ts1072.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const rd = (f) => fs.readFileSync(path.join(SRCDIR, "src", f), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const cut = (src, head) => { const i = src.indexOf(head); if (i < 0) return ""; const j = src.indexOf("\n  }\n", i); return src.slice(i, j + 4); };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const I = rd("Index.html"), i0 = I.indexOf("  let resetToken = '';"), i1 = I.indexOf("  $('#rsForm2').addEventListener('submit'", i0);
ok(i0 > 0 && i1 > i0, "0 비밀번호 찾기 코드 찾음");
const src = I.slice(i0, i1);
const B = { h: {}, go: [], els: {}, T: [], api: null };
const el = (id) => B.els[id] || (B.els[id] = { id, value: "", style: { display: id === "#rsForm2" ? "none" : "block" }, disabled: false, nreset: 0, reset() { this.nreset++; }, focus() {}, addEventListener(ev, fn) { B.h[id + ":" + ev] = fn; } });
const goEls = [{ addEventListener(ev, fn) { B.go.push(fn); } }];
new Function("B", "el", "goEls", "const $ = el, $$ = (q) => (/data-go=\"reset\"/.test(q) ? goEls : []), toast = (m) => B.T.push(m), netErr = () => {}, api = () => ({ then(f) { B.api = f; return { catch() { return { finally(g) { B.fin = g; } }; } }; } });\n" + src + "\n B.tok = () => resetToken;")(B, el, goEls);
ok(I.indexOf("id=\"rsForm1\"") > 0 && /data-go="reset"/.test(I), "1 화면에 들어가는 단추 · 양식 있음");
["#rsId", "#rsName", "#rsPhone", "#rsBank", "#rsAcc"].forEach((k) => { el(k).value = "x1"; }); el("#rsBirth").value = "900102";
B.h["#rsForm1:submit"]({ preventDefault() {} });
B.api({ ok: true, resetToken: "TOK" });
ok(el("#rsForm2").style.display === "block" && el("#rsForm1").style.display === "none" && B.tok() === "TOK", "2 본인 확인 뒤 2단계");
ok(B.go.length === 1, "3 들어가는 단추에 누름 처리 있음: " + B.go.length);
if (B.go[0]) B.go[0]();
ok(el("#rsForm1").style.display === "block" && el("#rsForm2").style.display === "none", "4 다시 들어오면 1단계가 보임");
ok(B.tok() === "", "5 받아 둔 열쇠를 버림");
ok(el("#rsForm1").nreset === 1 && el("#rsForm2").nreset === 1, "6 적어 둔 칸을 비움");
end();
