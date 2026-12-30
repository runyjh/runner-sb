// (S1060) 정산 「품앗이 · 용차 지정」 표: 날짜를 비운 줄이 저장은 되는데 어느 달에도 안 보이고 정산에도 안 들어간 채 남던 것 → 날짜를 넣으라고 알림
//  사용: node sbtest/ts1060.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
s.imp();
const d = call("adm_stlMonth", tok, "2026-11", true).summary.drivers;
const save = (rows) => call("adm_stlTableSave", tok, "yongcha", "2026-11", rows, "");
const stored = () => s.J("stlRead_('stl_yongcha').map(function (r) { return [stlYmd_(r.date), r.who, r.mode, r.price].join('/'); })");
const R = (o) => Object.assign({ date: "2026-11-05", who: d[1].name, whoId: d[1].id, route: "", mode: "금액", price: "70000", payer: "", memo: "" }, o);
let r = save([R({ date: "" })]);
ok(!r.ok && /날짜/.test(r.msg || ""), "1 날짜 없는 줄(수행자 · 금액 있음)은 거절: " + JSON.stringify(r).slice(0, 90));
ok(stored().length === 0, "2 거절된 줄은 저장 안 됨: " + stored().join(" "));
r = save([R({}), R({ date: "", who: "", whoId: "", price: "", memo: "메모만" })]);
ok(!r.ok && /2번째 줄/.test(r.msg || ""), "3 메모만 있고 날짜 없는 줄도 몇 번째 줄인지 알림: " + (r.msg || ""));
r = save([R({}), { date: "", who: "", whoId: "", route: "", mode: "건당", price: "", payer: "", memo: "" }]);
ok(r.ok && stored().length === 1 && stored()[0].indexOf("2026-11-05/") === 0, "4 지급구분만 남은 빈 줄은 버리고 나머지는 저장: " + JSON.stringify(r).slice(0, 60) + " " + stored().join(" "));
ok(s.J("stlRead_('stl_yongcha').filter(function (r) { return !r.date; }).length") === 0, "5 날짜 없는 줄이 남지 않음");
r = save([R({ date: "2026-12-05" })]);
ok(!r.ok && /정산기간/.test(r.msg || ""), "6 기간 밖 날짜는 예전처럼 거절");
r = save([R({ date: "2026-11-06", mode: "건당", price: "1100" })]);
ok(r.ok && stored().length === 1 && stored()[0].indexOf("2026-11-06/") === 0, "7 보통 줄 저장은 그대로");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
