// (S1067) 산재·고용 신고: 자격취득일 · 신고일에 없는 날짜(02-30) · 글자가 그대로 저장되고, 한 요청에 같은 계정이 두 번 오면 줄이 2개 생기던 것
//  사용: node sbtest/ts1067.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let s = M.start(SRCDIR, "2026-12-31T03:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const clock = (iso) => s.ev("Date.__setClock(function () { return " + Date.parse(iso) + "; }); 1");
const drv = (d) => s.J("driverById_(\x27" + d + "\x27)");
const setPw = (d, pw) => s.ev("var o = driverById_(\x27" + d + "\x27); writeFields_(SH.DRIVERS, o._row, passwordFields_(\x27" + pw + "\x27)); forgetDriver_(o); 1");
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const rows = () => s.J("readAll_(SH.INSREP).map(function (r) { return [r.month, r.acct, r.start, r.done, r.date]; })");
let r = call("adm_insRepSet", s.tok, "2026-11", [{ acct: "X1", name: "가나다", start: "2026-02-30", done: true, date: "2026-13-40" }, { acct: "X2", name: "라마바", start: "abc" }, { acct: "X2", name: "라마바", start: "2026-11-01" }, { acct: "X3", name: "사아자", start: "2026.11.3", done: true, date: "2026-12-05" }]);
const L = rows(), by = (a) => L.filter((x) => x[1] === a);
ok(r.ok, "0 저장: " + JSON.stringify(r).slice(0, 80));
ok(by("X1").length === 1 && by("X1")[0][2] === "", "1 없는 자격취득일(02-30)은 빈칸: " + JSON.stringify(by("X1")));
ok(by("X1")[0] && by("X1")[0][4] === "2026-12-31", "2 없는 신고일(13-40)은 오늘로: " + JSON.stringify(by("X1")));
ok(by("X2").length === 1, "3 같은 계정이 두 번 와도 한 줄: " + JSON.stringify(by("X2")));
ok(by("X2")[0] && by("X2")[0][2] === "2026-11-01", "4 뒤의 값으로(글자 abc 는 빈칸): " + JSON.stringify(by("X2")));
ok(by("X3")[0] && by("X3")[0][2] === "2026-11-03" && by("X3")[0][4] === "2026-12-05", "5 있는 날짜는 그대로(점 모양도): " + JSON.stringify(by("X3")));
r = call("adm_insRepSet", s.tok, "2026-11", [{ acct: "X2", name: "라마바", start: "2026-11-02" }]);
ok(rows().filter((x) => x[1] === "X2").length === 1 && rows().filter((x) => x[1] === "X2")[0][2] === "2026-11-02", "6 다시 저장하면 그 줄을 고침: " + JSON.stringify(rows()));
end();
