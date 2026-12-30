// (S1069) 올인원 기사 목록: 기사 창에서 저장하면 그 줄의 「알림 못 받음」 · 「앱 정지 M/D」 표시가 새로 고칠 때까지 사라지던 것
//  사용: node sbtest/ts1069.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const rd = (f) => fs.readFileSync(path.join(SRCDIR, "src", f), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const cut = (src, head) => { const i = src.indexOf(head); if (i < 0) return ""; const j = src.indexOf("\n  }\n", i); return src.slice(i, j + 4); };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const A = rd("Admin.html"), src = cut(A, "  function patchList(d) {");
ok(!!src, "0 patchList 찾음");
const mk = () => { const B = { all: [{ id: "a", status: "승인", name: "기사0", pushFlag: { k: "off", t: "x" }, stopAt: "2027-03-27", subOf: "" }, { id: "b", status: "승인", name: "기사1" }], counts: { all: 2, "승인": 2, "정지": 0 }, n: 0 };
  B.run = new Function("B", "let all = B.all, counts = B.counts; const renderTabs = () => { B.n++; }, renderRows = () => { B.n++; };\n" + src + "\n return function (d) { patchList(d); return all; };")(B); return B; };
let B = mk(), L = B.run({ id: "a", status: "승인", name: "기사0", phone: "010" });
ok(L[0].pushFlag && L[0].pushFlag.k === "off", "1 저장 뒤에도 「알림 못 받음」 표시 값이 남음: " + JSON.stringify(L[0].pushFlag));
ok(L[0].stopAt === "2027-03-27", "2 서버 답에 앱 정지일이 없으면 있던 값 그대로: " + L[0].stopAt);
ok(L[0].phone === "010" && B.n === 2, "3 다른 칸은 새 값 · 다시 그림");
B = mk(); L = B.run({ id: "a", status: "승인", name: "기사0", stopAt: "" });
ok(L[0].stopAt === "", "4 서버가 빈 값을 주면(재직으로 되돌림) 표시 지움: " + JSON.stringify(L[0].stopAt));
B = mk(); L = B.run({ id: "a", status: "승인", name: "기사0", stopAt: "2027-04-01" });
ok(L[0].stopAt === "2027-04-01", "5 서버가 새 날짜를 주면 그 값");
B = mk(); L = B.run({ id: "b", status: "정지", name: "기사1" });
ok(!L[1].pushFlag && !L[1].stopAt && B.counts["정지"] === 1 && B.counts["승인"] === 1, "6 표시가 없던 줄은 그대로 없음 · 수는 예전처럼");
B = mk(); L = B.run({ id: "n", status: "승인", name: "기사2" });
ok(L[0].id === "n" && !L[0].pushFlag && B.counts.all === 3, "7 새 기사 줄");
end();
