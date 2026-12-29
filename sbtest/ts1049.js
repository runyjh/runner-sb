// (S1049) 엑셀을 받는 사이 달을 바꾸면 「신고 완료로 바꿀까요」가 바꾼 달의 같은 기사에게 걸리던 것 — 달이 바뀌었으면 묻지 않음
//  사용: node sbtest/ts1049.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const A = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const cut = (h) => { const i = A.indexOf(h), j = A.indexOf("\n  }\n", i); return i > 0 && j > i ? A.slice(i, j + 4) : ""; };
const src = cut("  async function irExport(accts) {") + cut("  async function irEnrExport() {");
ok(src.length > 2000, "0 엑셀 받기 코드를 찾음");
const tick = () => new Promise((r) => setTimeout(r, 0));
const mk = () => {
  const B = { picks: [], apis: [], asked: [], saved: [], toasts: [], timers: [], btn: { disabled: false }, enr: { disabled: false } };
  B.IR = { month: "2026-11", sel: new Set(), rows: ["a1", "a2"].map((a, n) => ({ acct: a, name: "기사" + n, start: "2026-01-02", done: false, date: "" })) };
  const $ = (q) => (q === "#irXlsx" ? B.btn : q === "#irEnrX" ? B.enr : { disabled: false });
  const irSaveTo = () => new Promise((res) => B.picks.push(res));
  const api = (fn, month, accts) => new Promise((res) => B.apis.push({ fn, month, accts, res }));
  const f = new Function("$", "IR", "irTarget", "irEnrEff", "irEnrSt", "irAgain", "toast", "irSaveTo", "api", "irSavePut", "irSaveDrop", "ssXlsx", "irKey", "confirm", "dToday", "renderInsRep", "irSave", "setTimeout",
    src + "\nreturn { irExport: irExport, irEnrExport: irEnrExport };")($, B.IR, () => true, () => true, () => "대상", () => false, (m) => B.toasts.push(m), irSaveTo, api, async () => "받은 파일", () => {}, () => ({}), (h) => ({ "성명": "name" }[h] || ""),
    (m) => { B.asked.push(m); return true; }, () => "2026-12-29", () => {}, (l) => { B.saved.push(l.map((x) => x.acct)); return Promise.resolve({ ok: true }); }, (fn) => B.timers.push(fn));
  B.f = f; return B;
};
const answer = (B, n) => B.apis[n].res({ ok: true, month: B.apis[n].month, cfg: {}, noRrn: [], rows: B.apis[n].accts.map((a) => ({ acct: a, name: "기사", rrn: "", start: "20260102", bosu: 1 })) });
(async () => {
  let B;
  // S1049 — 받는 사이 달을 바꿈
  B = mk(); B.f.irExport(null); await tick(); B.picks[0]({ dl: 1 }); await tick();
  B.IR.month = "2026-12"; B.IR.rows = ["a1", "a2"].map((a, n) => ({ acct: a, name: "기사" + n, start: "2026-01-02", done: false, date: "" }));
  answer(B, 0); await tick(); await tick(); B.timers.forEach((t) => t()); await tick();
  ok(B.asked.length === 0 && B.saved.length === 0, "7 받는 사이 달을 바꾸면 바꾼 달 기사를 「신고 완료로」 묻지 않음: 물음 " + B.asked.length + " · 저장 " + B.saved.length);
  ok(B.IR.rows.every((x) => !x.done), "8 바꾼 달 줄은 미신고 그대로");
  ok(B.toasts.some((m) => /엑셀을 저장했습니다/.test(m)), "9 엑셀은 받은 달 것으로 저장됨(안내 그대로)");
  B = mk(); B.f.irExport(null); await tick(); B.picks[0]({ dl: 1 }); await tick(); answer(B, 0); await tick(); await tick(); B.timers.forEach((t) => t()); await tick();
  ok(B.asked.length === 1 && B.saved.length === 1 && B.IR.rows.every((x) => x.done), "10 같은 달이면 예전 그대로 묻고 신고 완료로: " + B.asked.length + " / " + B.saved.length);
  console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
})();
