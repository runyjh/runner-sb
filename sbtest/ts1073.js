// (S1073) 지운 기사가 품앗이 「일할 수 있는 기사」 목록 · 품앗이 주세요 카드에 계속 남던 것 (정지 기사는 빠짐 — 지운 기사만 남음)
//  사용: node sbtest/ts1073.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2026-12-01T17:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const tk = {}; ["d1", "d2", "d3"].forEach((d) => { tk[d] = s.ev("createSession_('" + d + "', false).token"); });
s.ev("(function () { ['d1','d2','d3'].forEach(function (id) { var o = driverById_(id); writeFields_(SH.DRIVERS, o._row, { qualNo: '123456789' }); forgetDriver_(o); }); return 1; })()");
const ids = () => (call("api_pmAvailList", tk.d1).drivers || []).map((x) => String(x.id)).sort().join(",");
let r = call("api_pmAvailSave", tk.d2, [{ date: "2026-12-06" }], "", {});
ok(r.ok, "0 d2 근무 가능일 올림: " + JSON.stringify(r).slice(0, 80));
r = call("api_pmAvailSave", tk.d3, [{ date: "2026-12-06" }], "", {});
ok(r.ok, "1 d3 근무 가능일 올림");
ok(ids() === "d2,d3", "2 처음에는 두 기사 모두 목록에: " + ids());
r = call("adm_deleteDriver", s.tok, "d3", "기사2"); s.ev("pmTouch_();1");
ok(r.ok, "3 d3 지움: " + JSON.stringify(r).slice(0, 80));
ok(ids() === "d2", "4 지운 기사는 「일할 수 있는 기사」 목록에서 빠짐: " + ids());
const adm = (call("adm_pmList", s.tok, {}).avail || []).map((x) => String(x.driverId)).join(",");
ok(adm === "d2", "5 올인원 품앗이 화면의 근무 가능 기사에도 없음 · 남은 기사는 그대로: " + adm);
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { status: ST.STOPPED }); forgetDriver_(o); pmTouch_(); return 1; })()");
ok(ids() === "", "6 정지 기사는 예전처럼 빠짐: " + ids());
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { status: ST.ACTIVE }); forgetDriver_(o); pmTouch_(); return 1; })()");
ok(ids() === "d2", "7 다시 승인되면 다시 보임: " + ids());
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
