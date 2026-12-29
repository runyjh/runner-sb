// (S1048) 산재·고용 [고른 기사만 엑셀] · [다시 신고 엑셀] · 고른 기사 [입직신고 엑셀]을 연달아 두 번 누르면 저장 창과 「신고 완료로 바꿀까요」가 두 번씩 뜨던 것 — 받는 중에는 한 번만 ([공단 업로드 엑셀] 단추와 같게)
//  사용: node sbtest/ts1048.js <runner-allinone 폴더>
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
  // S1048 — 두 번 누름
  let B = mk(); B.IR.sel = new Set(["a1"]);
  B.f.irExport(["a1"]); B.f.irExport(["a1"]); await tick();
  ok(B.picks.length === 1, "1 [고른 기사만 엑셀] 두 번 눌러도 저장 창은 한 번: " + B.picks.length);
  B.picks[0]({ dl: 1 }); await tick(); answer(B, 0); await tick(); await tick(); B.timers.forEach((t) => t());
  ok(B.apis.length === 1 && B.asked.length === 1, "2 서버 요청 · 「신고 완료로」 물음도 한 번: " + B.apis.length + " / " + B.asked.length);
  ok(B.btn.disabled === false, "3 끝나면 다시 누를 수 있음");
  B.f.irExport(["a1"]); await tick();
  ok(B.picks.length === 2, "4 끝난 뒤 다시 누르면 다시 받음(예전 그대로): " + B.picks.length);
  B = mk(); B.f.irExport(null); await tick(); B.picks[0](null); await tick();
  ok(B.btn.disabled === false && B.toasts.some((m) => /저장을 취소/.test(m)), "5 저장 창 [취소] 뒤에도 다시 누를 수 있음(예전 그대로)");
  B = mk(); B.IR.sel = new Set(["a1"]);
  B.f.irEnrExport(); B.f.irEnrExport(); await tick();
  ok(B.picks.length === 1, "6 고른 기사 [입직신고 엑셀]도 한 번: " + B.picks.length);
  console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
})();
