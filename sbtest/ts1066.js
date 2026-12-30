// (S1066) 자격 취득일에 달력에 없는 날짜(02-30 · 13-45 · 0000-00-00)가 저장되던 것(관리자 수정 · 기사 내 정보 · 가입) — S1011 · S1035 와 같은 규칙으로 거절
//  사용: node sbtest/ts1066.js <runner-allinone 폴더>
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
const q0 = drv("d1").qualDate || "";
let r = call("adm_updateDriver", s.tok, "d1", { qualDate: "2026-02-30" });
ok(r.ok === false && /자격 취득일/.test(r.msg || "") && (drv("d1").qualDate || "") === q0, "1 관리자: 02-30 거절: " + JSON.stringify(r).slice(0, 90));
const t3 = s.ev("createSession_(\x27d3\x27, false).token"), q3 = drv("d3").qualDate || "";
r = call("api_myProfileSave", t3, { qualDate: "2026-13-45" }, {}, "");
ok(r.ok === false && (drv("d3").qualDate || "") === q3, "2 기사 본인: 13-45 거절: " + JSON.stringify(r).slice(0, 90));
const su = (q) => { try { return s.J("validateSignup_({loginId:\x27newone1\x27,password:\x27abcd1234\x27,name:\x27가나다\x27,rrn:\x279001011234567\x27,address:\x27주소\x27,phone:\x2701012345678\x27,bizNo:\x271234567890\x27,qualDate:\x27" + q + "\x27,qualNo:\x27123456789\x27,licenseNo:\x27111012345612\x27,licenseType:\x271종 보통\x27,carName:\x27포터\x27,carYear:\x272020\x27,maxLoad:\x271000\x27,bankName:\x27은행\x27,account:\x2712345678\x27,accountHolder:\x27가나다\x27,agree:true}).qualDate"); } catch (e) { return "REJECT " + e.message; } };
ok(/^REJECT.*자격 취득일/.test(su("0000-00-00")), "3 가입: 0000-00-00 거절: " + su("0000-00-00"));
ok(/^REJECT.*자격 취득일/.test(su("2025-02-29")), "4 가입: 평년 02-29 거절");
ok(su("2024-02-29") === "2024-02-29", "5 가입: 있는 날짜는 그대로: " + su("2024-02-29"));
r = call("adm_updateDriver", s.tok, "d1", { qualDate: "2024-02-29" });
ok(r.ok && drv("d1").qualDate === "2024-02-29", "6 관리자: 있는 날짜는 저장: " + JSON.stringify(r).slice(0, 80));
r = call("api_myProfileSave", t3, { qualDate: "2023-05-06" }, {}, "");
ok(r.ok && drv("d3").qualDate === "2023-05-06", "7 기사 본인: 있는 날짜는 저장: " + JSON.stringify(r).slice(0, 80));
end();
