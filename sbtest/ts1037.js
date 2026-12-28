// (S1037) 스케줄 붙여넣기: 아직 재직 중인 퇴사 예정 기사의 예정일 뒤 빈칸을 「퇴사일 이후」라고 묻던 것 — 한 칸 입력(goneOk · S814)과 같은 말(퇴사예정일)로
//  사용: node sbtest/ts1037.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const A = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const i = A.indexOf("  function goneBatch(list) {"), j = A.indexOf("\n  }\n", i);
ok(i > 0 && j > i, "0 붙여넣기 확인 코드를 찾음");
const src = A.slice(i, j + 4);
const run = (rows) => { const B = { asked: [], toasts: [] }; const wsLeft = (d) => !!d && (d.workStatus === "퇴사" || (d.workStatus !== "휴직" && !!d.leavePlan)); const drvGone = (d, dt) => !!d && (d.workStatus === "휴직" || (wsLeft(d) && (!d.leaveDate || dt >= d.leaveDate)));
  const f = new Function("confirm", "toast", "drvGone", "wsLeft", "sget", src + "\nreturn goneBatch;")((m) => { B.asked.push(m); return true; }, (m) => B.toasts.push(m), drvGone, wsLeft, () => "");
  B.out = f(rows.map((d, n) => ({ row: "r" + n, date: "2026-12-30", value: "출근", _r: { kind: "d", row: "r" + n, d } }))); return B; };
const plan = { name: "기사0", workStatus: "재직", leavePlan: "2026-12-20", leaveDate: "2026-12-21" }, left = { name: "기사1", workStatus: "퇴사", leaveDate: "2026-12-21" }, work = { name: "기사2", workStatus: "재직" };
let r = run([plan]);
ok(r.asked.length === 1 && /^퇴사예정일 이후인 빈칸이 1개/.test(r.asked[0]), "1 퇴사 예정 기사만이면 「퇴사예정일 이후」: " + String(r.asked[0]).slice(0, 30));
r = run([left]);
ok(r.asked.length === 1 && /^퇴사일 이후인 빈칸이 1개/.test(r.asked[0]), "2 퇴사한 기사만이면 예전 그대로 「퇴사일 이후」: " + String(r.asked[0]).slice(0, 30));
r = run([plan, left, work]);
ok(r.asked.length === 1 && /^퇴사일 · 퇴사예정일 이후인 빈칸이 2개/.test(r.asked[0]), "3 섞여 있으면 둘 다 적음: " + String(r.asked[0]).slice(0, 40));
ok(r.out && r.out.length === 3, "4 [확인]이면 모두 넣음(예전 그대로): " + (r.out && r.out.length));
r = run([work]);
ok(r.asked.length === 0 && r.out.length === 1, "5 재직 기사만이면 묻지 않음");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
