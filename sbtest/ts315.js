// (S315) 기사스케줄: 끌어 채우기 · 붙여넣기로는 퇴사일 이후 · 휴직 빈칸에 확인 없이 들어가던 것 (S156 · S308 의 남은 길)
//  사용: node sbtest/ts315.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const src = fnSrc("function goneBatch(list)");
ok(!!src, "1 여러 칸 확인 함수가 있음");
if (!src) END();
const R = {
  on: { kind: "d", row: "A", d: { name: "가", workStatus: "재직" } },
  left: { kind: "d", row: "B", d: { name: "나", workStatus: "퇴사", leaveDate: "2026-12-11" } },
  rest: { kind: "d", row: "C", d: { name: "다", workStatus: "휴직" } },
  note: { kind: "n", row: "N" },
};
const run = (list, yes, cells) => { const T = [], Q = []; const f = new Function("sget", "toast", "confirm", lineOf("const drvGone = (d, dt) =>") + "\n" + src + "\n return goneBatch;")((r, d) => (cells || {})[r + "|" + d] || "", (m) => T.push(m), (m) => { Q.push(m); return yes; }); return { out: f(list).map((x) => x.row + x.date.slice(8)).sort().join(","), T: T, Q: Q }; };
const L = () => [
  { row: "A", date: "2026-12-12", value: "출근", _r: R.on },
  { row: "B", date: "2026-12-10", value: "출근", _r: R.left }, // 퇴사일 전
  { row: "B", date: "2026-12-12", value: "출근", _r: R.left }, // 퇴사일 뒤 빈칸
  { row: "C", date: "2026-12-12", value: "출근", _r: R.rest }, // 휴직
  { row: "N", date: "2026-12-12", value: "메모", _r: R.note },
];
const a = run(L(), false);
ok(a.out === "A12,B10,N12", "2 [취소]: 퇴사일 이후 빈칸과 휴직 칸만 빠지고 나머지는 들어감 — " + a.out);
ok(a.Q.length === 1 && /퇴사일 이후인 빈칸이 1개/.test(a.Q[0]) && /나/.test(a.Q[0]), "3 퇴사일 이후 빈칸은 한 번만 물음 (몇 칸 · 누구)");
ok(a.T.length === 1 && /휴직 중인 기사의 빈칸 1개/.test(a.T[0]), "4 휴직 칸은 막고 알림");
const b = run(L(), true);
ok(b.out === "A12,B10,B12,N12", "5 [확인]: 퇴사 후 근무 칸도 들어감 (휴직은 그대로 막음) — " + b.out);
const c = run([{ row: "B", date: "2026-12-12", value: "", _r: R.left }, { row: "B", date: "2026-12-13", value: "휴무", _r: R.left }], false, { "B|2026-12-13": "출근" });
ok(c.out === "B12,B13" && !c.Q.length, "6 지우기 · 이미 글자가 있는 칸 고치기는 묻지 않음");
ok(/setCells\(goneBatch\(list\)\);\n  \}\n  \/\/ 복사/.test(ad), "7 끌어 채우기 · 한 값으로 여러 칸 채우기가 이 확인을 거침");
ok(/붙여 넣지 않았습니다\. ' \+ CELL_RULE_MSG\);\n    setCells\(goneBatch\(list\)\);/.test(ad), "8 붙여넣기가 이 확인을 거침");
END();
