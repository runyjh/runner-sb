// (S1058) 마감한 달의 퇴사 보류금 줄을 고치거나 지울 수 있어, 뒤 달의 「보류금 반환」이 실제로 뗀 금액과 달라지던 것 → 그 달 마감을 푼 뒤에만
//  사용: node sbtest/ts1058.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
s.imp();
const sum = call("adm_stlMonth", tok, "2026-11", true).summary, d1 = sum.drivers[0], d2 = sum.drivers[1];
const save = (rows) => call("adm_stlTableSave", tok, "leave", "", rows, "");
const rows = () => s.J("stlRead_('stl_leave').map(function (r) { return [r.name, r.month, r.amt, r.memo].join('/'); })");
const A = { name: d1.name, acct: d1.id, month: "2026-11", amt: "100000", memo: "" }, B = { name: d2.name, acct: d2.id, month: "2026-12", amt: "", memo: "" };
ok(save([A, B]).ok && rows().length === 2, "0 차림: 11월 · 12월 보류금 줄 저장");
ok(save([Object.assign({}, A, { amt: "150000" }), B]).ok && save([A, B]).ok, "1 마감 전에는 금액을 고칠 수 있음(그대로)");
ok(call("adm_stlClose", tok, "2026-11", true).ok, "2 11월 마감");
let r = save([Object.assign({}, A, { amt: "300000" }), B]);
ok(!r.ok && /마감/.test(r.msg || "") && /11월/.test(r.msg || ""), "3 마감한 달 줄의 금액 고치기는 거절: " + JSON.stringify(r).slice(0, 120));
r = save([B]);
ok(!r.ok && /마감/.test(r.msg || ""), "4 마감한 달 줄 지우기는 거절: " + JSON.stringify(r).slice(0, 80));
r = save([Object.assign({}, A, { month: "2026-12" }), B]);
ok(!r.ok, "5 마감한 달 줄의 퇴사월 옮기기는 거절");
ok(rows().length === 2 && rows()[0].indexOf("/2026-11/100000/") > 0, "6 거절된 뒤 줄은 그대로: " + rows().join(" "));
ok(save([Object.assign({}, A, { memo: "안내 고침" }), B]).ok && rows()[0].slice(-5) === "안내 고침", "7 정산서 메모만 고치는 것은 됨");
ok(save([Object.assign({}, A, { memo: "안내 고침" }), Object.assign({}, B, { amt: "50000" })]).ok, "8 마감 안 한 달(12월) 줄은 고칠 수 있음");
ok(save([Object.assign({}, A, { memo: "안내 고침" })]).ok && rows().length === 1, "9 마감 안 한 달 줄은 지울 수 있음");
ok(call("adm_stlClose", tok, "2026-11", false).ok && save([Object.assign({}, A, { amt: "300000" })]).ok, "10 마감을 풀면 고칠 수 있음");
ok(save([]).ok && rows().length === 0, "11 마감을 풀면 지울 수 있음");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
