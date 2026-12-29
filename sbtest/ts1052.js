// (S1052) 매입·매출 「15일 입금과 배분」: 이체 완료 체크 · 금액을 바꾼 뒤 본문은 바뀌는데 위쪽 통장 잔액 띠 · 단계의 「N/9 완료」는 다른 탭에 갔다 와야 바뀌던 것
//  사용: node sbtest/ts1052.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const a = adm.indexOf("  function loadFund() {"), src = adm.slice(a, adm.indexOf("\n  }\n", a) + 5);
ok(a > 0 && /adm_stlFund/.test(src), "0 loadFund 를 찾음");
const mk = () => { const B = { n: { render: 0, steps: 0, pq: 0, toast: 0, fail: 0 }, res: null, rej: null, el: { innerHTML: "" } };
  B.STX = { paneSeq: 1, month: "2026-11", fund: null };
  B.fn = new Function("$", "STX", "api", "renderFund", "pqFund", "stRenderSteps", "toast", "spinFail", src + "\nreturn loadFund;")(() => B.el, B.STX, () => new Promise((res, rej) => { B.res = res; B.rej = rej; }), () => { B.n.render++; }, () => { B.n.pq++; }, () => { B.n.steps++; B.seen = B.STX.fund; }, () => { B.n.toast++; }, () => { B.n.fail++; });
  return B; };
const tick = () => new Promise((r) => setTimeout(r, 5));
(async () => {
  let B = mk(); B.fn(); const F = { ok: true, month: "2026-11", banks: [] }; B.res(F); await tick();
  ok(B.n.render === 1 && B.n.steps === 1, "1 받은 뒤 본문과 함께 단계 · 통장 띠도 다시 그림: " + JSON.stringify(B.n));
  ok(B.seen === F && B.STX.fund === F, "2 다시 그릴 때는 새로 받은 자료가 이미 들어 있음");
  B = mk(); B.fn(); B.res({ ok: false, msg: "x" }); await tick();
  ok(B.n.render === 0 && B.n.steps === 0 && B.n.toast === 1, "3 실패 답이면 아무것도 다시 안 그림");
  B = mk(); B.fn(); B.STX.paneSeq = 2; B.res(F); await tick();
  ok(B.n.render === 0 && B.n.steps === 0 && B.STX.fund === null, "4 다른 탭으로 옮긴 뒤 온 답은 버림(그대로)");
  B = mk(); B.fn(); B.fn(); B.res(F); await tick();
  ok(B.n.render === 1 && B.n.steps === 1, "5 연달아 두 번 받으면 마지막 것만 한 번");
  B = mk(); B.fn(); B.rej(new Error("x")); await tick();
  ok(B.n.fail === 1 && B.n.steps === 0, "6 끊기면 예전처럼 「못 받음」 표시만");
  console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
})();
