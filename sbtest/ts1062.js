// (S1062) 「로그인 옮기기」 번호를 만든 뒤 비밀번호가 바뀌면(본인 변경 · 임시 비밀번호) 그 번호로 새 로그인을 받지 못함 — S468 과 같은 규칙
//  사용: node sbtest/ts1062.js <runner-allinone 폴더>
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
setPw("d1", "oldpass11");
clock("2026-12-31T03:00:10+09:00");
const a = call("api_login", "d1x", "oldpass11", false), b = call("api_login", "d1x", "oldpass11", false);
ok(a.ok && b.ok, "0 로그인 둘");
const h1 = call("api_handoffMake", a.token); ok(h1.ok && h1.code, "1 옮기기 번호 만들기");
clock("2026-12-31T03:01:00+09:00");
const cp = call("api_changePassword", b.token, "oldpass11", "newpass22"); ok(cp.ok, "2 다른 기기에서 비밀번호 변경: " + JSON.stringify(cp).slice(0, 80));
clock("2026-12-31T03:01:30+09:00");
ok(call("api_checkSession", a.token).code === "EXPIRED", "3 예전 로그인은 끊김");
const u1 = call("api_handoffUse", h1.code); ok(u1.ok === false && !u1.token, "4 비밀번호 바꾼 뒤에는 옛 번호로 새 로그인 못 받음: " + JSON.stringify(u1).slice(0, 80));
/* 임시 비밀번호 */
const n1 = call("api_login", "d1x", "newpass22", false); const h2 = call("api_handoffMake", n1.token); ok(h2.ok, "5 새 로그인으로 번호");
clock("2026-12-31T03:02:30+09:00");
ok(call("adm_setTempPassword", s.tok, "d1", "temppw333").ok, "6 임시 비밀번호");
clock("2026-12-31T03:03:00+09:00");
const u2 = call("api_handoffUse", h2.code); ok(u2.ok === false && !u2.token, "7 임시 비밀번호 뒤에도 못 받음: " + JSON.stringify(u2).slice(0, 80));
/* 보통 길은 그대로 */
setPw("d2", "okpass111"); clock("2026-12-31T03:05:00+09:00");
const c = call("api_login", "d2x", "okpass111", false), h3 = call("api_handoffMake", c.token);
clock("2026-12-31T03:05:20+09:00");
const u3 = call("api_handoffUse", h3.code); ok(u3.ok && u3.token && call("api_checkSession", u3.token).ok, "8 비밀번호를 안 바꿨으면 그대로 옮겨짐: " + JSON.stringify(u3).slice(0, 80));
ok(call("api_handoffUse", h3.code).ok === false, "9 번호는 한 번만");
end();
