// (S1065) 퇴사를 번복했던(재입사) 기사를 퇴사일 없이 다시 「퇴사」로 바꾸면 퇴사예정일이 아니라 옛 퇴사일이 퇴사일이 되던 것 — S922 화면과 같게 옛 퇴사일은 빈칸처럼
//  사용: node sbtest/ts1065.js <runner-allinone 폴더>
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
let r = call("adm_updateDriver", s.tok, "d2", { workStatus: "퇴사", leaveDate: "2026-06-30" }); ok(r.ok && drv("d2").leaveDate === "2026-06-30", "0 첫 퇴사");
r = call("adm_updateDriver", s.tok, "d2", { workStatus: "" }); ok(r.ok, "1 번복(재직)");
r = call("adm_updateDriver", s.tok, "d2", { leaveReq: "2026-12-20" }); ok(r.ok && drv("d2").leavePlan === "2027-02-20", "2 퇴사 요청일 → 예정일 2027-02-20: " + drv("d2").leavePlan);
r = call("adm_updateDriver", s.tok, "d2", { workStatus: "퇴사" });
ok(r.ok && drv("d2").leaveDate === "2027-02-20", "3 퇴사일 = 퇴사예정일(옛 퇴사일 2026-06-30 이 아님): " + drv("d2").leaveDate);
call("adm_updateDriver", s.tok, "d3", { leaveReq: "2026-12-20" }); call("adm_updateDriver", s.tok, "d3", { workStatus: "퇴사" });
ok(drv("d3").leaveDate === "2027-02-20", "4 옛 퇴사일이 없는 기사는 그대로 예정일: " + drv("d3").leaveDate);
call("adm_updateDriver", s.tok, "d1", { workStatus: "퇴사", leaveDate: "2026-06-30" });
r = call("adm_updateDriver", s.tok, "d1", { leaveDate: "2026-07-15" });
ok(r.ok && drv("d1").leaveDate === "2026-07-15", "5 퇴사 중인 기사의 퇴사일 고치기는 그대로: " + drv("d1").leaveDate);
r = call("adm_updateDriver", s.tok, "d1", { memo: "m" });
ok(drv("d1").leaveDate === "2026-07-15" && drv("d1").workStatus === "퇴사", "6 퇴사 중인 기사의 다른 칸 저장은 퇴사일을 안 건드림");
end();
