// (S1054) 견적 안내문 편집 화면의 산재 · 고용(S1051): 「공단 납부 합계」를 산재 · 고용 따로 반올림해 더해, 러너 부담률 기본값이 50% 가 아니면 정산서(stlFinish_ 의 totalAct)와 1원 다르던 것
//  사용: node sbtest/ts1054.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8"), gs = fs.readFileSync(path.join(SRCDIR, "src", "Settle.gs"), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const a = adm.indexOf("  function qtInsCalc(L) {"), src = adm.slice(a, adm.indexOf("\n  }\n", a) + 5);
ok(a > 0, "0 qtInsCalc 를 찾음");
ok(/const totalAct = Math\.round\(\(san0 \+ goy0\) \/ dr0\);/.test(gs), "1 정산서는 기사분 합을 한 번에 나눠 반올림");
const f10 = (n) => (n > 0 ? Math.floor(n / 10 + 1e-9) * 10 : 0);
const run = (runner) => { const c = { vat: 0.1, camp: {}, expense: 0.274, san: 0.0166, commute: 0.0006, goy: 0.016, goyMin: 800000, runner: runner, insBasis: "공급가" }, QT = { ins: c };
  const calc = new Function("QT", src + "\nreturn qtInsCalc;")(QT); let bad = 0, n = 0, sumBad = 0, drvBad = 0;
  for (let inv = 700000; inv <= 9000000; inv += 73331) { const o = calc([{ id: "c1", v: inv }]); n++;
    const sup = Math.round(inv / 1.1), b0 = sup * (1 - c.expense), d0 = 1 - runner, s0 = f10(b0 * (c.san + c.commute) * d0), g0 = b0 < c.goyMin ? 0 : f10(b0 * c.goy * d0), want = Math.round((s0 + g0) / d0);
    if (o.sT + o.gT !== want) bad++; if (o.san !== s0 || o.goy !== g0) drvBad++; if (o.net !== inv - o.san - o.goy || o.sT < o.san || o.gT < o.goy) sumBad++; }
  return { n: n, bad: bad, drvBad: drvBad, sumBad: sumBad }; };
const r30 = run(0.3), r50 = run(0.5), r0 = run(0), r70 = run(0.7);
ok(r30.n > 100 && r30.bad === 0, "2 러너 부담 30%: 공단 납부 합계 = 정산서 값 (" + r30.bad + " / " + r30.n + " 다름)");
ok(r70.bad === 0, "3 러너 부담 70%: " + r70.bad + " / " + r70.n + " 다름");
ok(r50.bad === 0 && r0.bad === 0, "4 50% · 0% 는 예전처럼 같음");
ok(r30.drvBad + r50.drvBad + r70.drvBad === 0, "5 기사 부담(산재 · 고용 10원 내림)은 그대로");
ok(r30.sumBad + r50.sumBad + r70.sumBad + r0.sumBad === 0, "6 받는 돈 · 러너 부담이 음수가 되지 않음");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
