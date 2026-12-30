// (S1064) 산재·고용 공단 양식의 자격취득일이 엑셀 날짜 숫자(46023)로 오면 다섯 자리 숫자가 그대로 저장돼 공단 엑셀로 나가던 것 → 날짜 8자리로
//  사용: node sbtest/ts1064.js <runner-allinone 폴더>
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
const r = call("adm_insRepCfg", s.tok, { enrolled: { file: "a.xlsx", names: ["가나다", "라마바", "사아자", "차카타"], info: { "가나다": { kind: "5", start: "46023" }, "라마바": { kind: "5", start: "2026-01-01" }, "사아자": { kind: "5", start: 46023.5 }, "차카타": { kind: "5", start: "20260315" } } } });
const info = (r && r.cfg && r.cfg.enrolled && r.cfg.enrolled.info) || {};
ok(r.ok, "0 저장: " + JSON.stringify(r).slice(0, 100));
ok((info["가나다"] || [])[1] === "20260101", "1 엑셀 날짜 숫자 46023 → 20260101: " + JSON.stringify(info["가나다"]));
ok((info["사아자"] || [])[1] === "20260101", "2 시각이 붙은 숫자 46023.5 도: " + JSON.stringify(info["사아자"]));
ok((info["라마바"] || [])[1] === "20260101", "3 글자 날짜는 그대로: " + JSON.stringify(info["라마바"]));
ok((info["차카타"] || [])[1] === "20260315", "4 8자리 숫자 날짜는 그대로: " + JSON.stringify(info["차카타"]));
ok((info["가나다"] || [])[0] === "5", "5 보험구분 그대로");
end();
