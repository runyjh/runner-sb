// (S1061) 정산 공제·가감 · 고정수당·공제 · 가불금 · 퇴사 보류금의 원 금액 칸이 소수 · 「50%」를 받아 정산서 실입금에 소수가 생기거나 0.5원이 들어가던 것
//  사용: node sbtest/ts1061.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
s.imp();
const S0 = call("adm_stlMonth", tok, "2026-11", true).summary, d = S0.drivers[0], net0 = d.net;
const item = s.J("stlItems_().list.filter(function (x) { return x.side === '차감'; })[0].name");
const adj = (amt) => call("adm_stlTableSave", tok, "adjust", "2026-11", [{ name: d.name, acct: d.id, item: item, amt: amt, memo: "", note: "" }], "");
const netNow = () => call("adm_stlMonth", tok, "2026-11", true).summary.drivers[0].net;
let r = adj("1234.56");
ok(!r.ok && /원 단위/.test(r.msg || ""), "1 공제·가감 금액 1234.56 은 거절: " + JSON.stringify(r).slice(0, 100));
r = adj("50%");
ok(!r.ok && /원 단위/.test(r.msg || ""), "2 공제·가감 금액 50% 는 거절: " + JSON.stringify(r).slice(0, 100));
ok(netNow() === net0 && Number.isInteger(netNow()), "3 거절 뒤 실입금 그대로 · 정수: " + netNow());
r = adj("50,000원");
ok(r.ok && netNow() === net0 - 50000, "4 보통 금액(50,000원)은 그대로 저장 · 반영: " + JSON.stringify(r).slice(0, 60) + " " + netNow());
ok(adj("-30000").ok, "5 음수 금액은 예전 그대로 받음");
const tb = (name, row) => call("adm_stlTableSave", tok, name, "", [row], "");
ok(!tb("regular", { name: d.name, acct: d.id, item: item, amt: "1000.5", from: "2026-11", to: "", memo: "" }).ok, "6 고정수당·공제 월 금액 소수 거절");
ok(!tb("advance", { name: d.name, acct: d.id, date: "2026-11-01", amt: "300000", bank: "", due: "", paid: "0.5", memo: "" }).ok, "7 가불금 상환금 소수 거절");
ok(!tb("advance", { name: d.name, acct: d.id, date: "2026-11-01", amt: "10%", bank: "", due: "", paid: "", memo: "" }).ok, "8 가불금 10% 거절");
ok(!tb("leave", { name: d.name, acct: d.id, month: "2026-12", amt: "100000.4", memo: "" }).ok, "9 퇴사 보류금 소수 거절");
ok(tb("advance", { name: d.name, acct: d.id, date: "2026-11-01", amt: "300000", bank: "", due: "", paid: "100000", memo: "" }).ok, "10 보통 가불금은 그대로");
r = call("adm_stlTableSave", tok, "tmp", "", [{ name: "기사0", from: "2026-11-01", to: "2026-11-02", price: "1100.5", routes: "", memo: "" }], "");
ok(r.ok || !/원 단위/.test(r.msg || ""), "11 단가 칸(일시단가)은 소수를 예전처럼 받음: " + JSON.stringify(r).slice(0, 80));
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
