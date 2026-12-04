// (S542) 기사앱: 비밀번호 변경 화면(임시 비밀번호) 위로 앱 설치 안내 창이 뜨던 것 — S114 규칙 「비밀번호 변경 화면 위로 다른 창이 안 뜸」에 설치 창만 빠져 있었음
//  사용: node sbtest/ts542.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const sig = "window.instAuto = function () {";
const a = ix.indexOf(sig); let d = 0, b = ix.indexOf("{", a + sig.length - 1);
for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } }
const src = a < 0 ? "" : ix.slice(a, b + 1);
ok(!!src, "1 설치 창을 저절로 띄우는 함수가 있음");
const mk = (hidden) => ({ textContent: "", disabled: false, classList: { _h: hidden, contains(c) { return c === "hidden" && this._h; }, add(c) { if (c === "hidden") this._h = true; }, remove(c) { if (c === "hidden") this._h = false; }, toggle() {} } });
function world(pw) {
  const els = { "#instPop": mk(true), "#pushPop": mk(true), "#ntPop": mk(true), "#slPop": mk(true), "#dirPop": mk(true) };
  const B = { pw, timers: [], els };
  const $ = (q) => els[q] || (els[q] = mk(true));
  const win = {};
  const run = new Function("window", "$", "pwOn", "setTimeout", "sessionStorage", "store", "TOKEN", "MENU_OFF", "installed", "W", "popOpen", "ios", "inApp", "PVT", "wantChrome", "wait", "autoN",
    src + "; return window.instAuto;");
  B.fn = run(win, $, () => B.pw, (f, ms) => { B.timers.push({ f, ms }); }, { getItem: () => null }, { get: () => "tok" }, "T", [], false, { done: false }, () => !els["#instPop"].classList._h, false, false, false, false, () => {}, 0);
  win.instAuto = B.fn;
  return B;
}
if (src) {
  let B = world(true); B.fn();
  ok(B.els["#instPop"].classList._h === true, "2 비밀번호 변경 화면이 떠 있으면 설치 창을 띄우지 않음");
  ok(B.timers.length === 1 && B.timers[0].ms >= 1000, "3 그 대신 조금 뒤 다시 봄");
  B.pw = false; if (B.timers[0]) B.timers[0].f();
  ok(B.els["#instPop"].classList._h === false, "4 비밀번호를 바꾸고 나오면 그때 설치 창이 뜸");
  B = world(false); B.fn();
  ok(B.els["#instPop"].classList._h === false, "5 비밀번호 변경 화면이 아니면 예전처럼 바로 뜸");
  B = world(false); B.els["#ntPop"].classList._h = false; B.fn();
  ok(B.els["#instPop"].classList._h === true && B.timers.length === 1, "6 다른 안내 창이 떠 있으면 기다림(그대로)");
}
// 저절로 뜨는 안내 창은 모두 비밀번호 변경 화면을 봄
const seg = (s, n) => { const i = ix.indexOf(s); return i < 0 ? "" : ix.slice(i, i + n); };
ok(/pwOn\(\)/.test(seg("function instBoot() {", 200)) && /pwOn\(\)/.test(seg("function bibBoot(open) {", 900)) && /pwOn\(\)/.test(seg("function showNtPop(n) {", 300)), "7 지시사항 · 배번호 · 중요 공지 창도 그대로 기다림");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
