// (S1068) 민감 서류(진료확인서)의 요청 사유 · 다시 요청 사유가 관리자 작업 기록에 그대로 남던 것 (화면에서는 열람 명단에게만 보임)
//  사용: node sbtest/ts1068.js <runner-allinone 폴더>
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
const logs = () => JSON.stringify(s.J("sheet_(SH.ALOG).getDataRange().getValues()"));
let r = call("adm_docReq", s.tok, { driverIds: ["d1"], typeId: "med", reason: "MARKSICK 허리", date: "2026-12-30", due: "auto" });
ok(r.ok && r.n === 1, "0 민감 서류 요청: " + JSON.stringify(r).slice(0, 80));
ok(/자료 요청/.test(logs()) && /진료확인서/.test(logs()), "1 작업 기록에 요청 줄 · 서류 이름은 남음");
ok(logs().indexOf("MARKSICK") < 0, "2 민감 서류 사유는 작업 기록에 없음");
r = call("adm_docReq", s.tok, { driverIds: ["d2"], typeId: "ins", reason: "MARKPLAIN 갱신", due: "auto" });
ok(r.ok && logs().indexOf("MARKPLAIN") >= 0, "3 보통 서류 사유는 그대로 기록: " + JSON.stringify(r).slice(0, 80));
ok(s.J("readAll_(SH.DREQ).filter(function (o) { return o.typeId === \x27med\x27; })[0].reason") === "MARKSICK 허리", "4 요청 줄의 사유는 그대로 저장(열람 명단 화면용)");
end();
