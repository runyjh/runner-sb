// (S1078) 백업 기사의 기사앱 「내 라우트 허위 배송완료」: 다른 캠프 이름이 적힌 칸을 자기 캠프 노선으로 읽고, 「[병가 대체 200B]」 메모 속 번호까지 탄 노선으로 세던 것
//  사용: node sbtest/ts1078.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const s = mk("2027-01-01T10:00:00+09:00"), t = s.tok, c = s.call;
c("adm_campSave", t, { name: "군포1캠프" }); c("adm_campSave", t, { name: "안양1캠프" });
const camps = c("adm_routeAll", t).camps, gid = camps.find((x) => x.name === "군포1캠프").id, aid = camps.find((x) => x.name === "안양1캠프").id;
["200AB", "300A"].forEach((code) => c("adm_routeSave", t, { campId: gid, code: code })); c("adm_routeSave", t, { campId: aid, code: "200A" });
s.setDrv("d1", { schCampId: gid, schCamp: "군포1캠프", baseRoute: "200AB" });
s.setDrv("d3", { schCampId: gid, schCamp: "군포1캠프", baseRoute: "", driverType: "백업" });
c("adm_schWeek", t, "2026-12-20");
let r = c("adm_schSave", t, [{ row: "d3", date: "2026-12-22", value: "안양1 200A", old: "" }, { row: "d3", date: "2026-12-23", value: "300A [병가 대체 200B]", old: "" }]);
ok(r.ok, "0 백업 기사 칸 넣음: " + JSON.stringify(r).slice(0, 80));
r = c("adm_fakeSave", t, { year: 2026, wk: 52, file: "f", rows: [
  { wk: 52, wave: "W1", camp: "군포1", code: "200_A", rate: "6%", grade: "4" }, { wk: 52, wave: "W1", camp: "군포1", code: "200_B", rate: "3%", grade: "3" },
  { wk: 52, wave: "W1", camp: "군포1", code: "300_A", rate: "0%", grade: "1" }, { wk: 52, wave: "W1", camp: "안양1", code: "200_A", rate: "0%", grade: "1" }] });
ok(r.ok, "1 허위 배송 자료 넣음");
const mine = (id) => (c("api_myFake", s.ev("createSession_('" + id + "', false).token")).routes || []).map((x) => x.camp + "|" + x.code).sort().join(",");
const m3 = mine("d3");
ok(m3 === "군포1|300A,안양1|200A", "2 백업 기사에게는 실제로 탄 두 노선만: " + m3);
ok(m3.indexOf("군포1|200A") < 0, "3 다른 캠프 칸(안양1 200A)을 자기 캠프 200A 로 읽지 않음: " + m3);
ok(m3.indexOf("200B") < 0, "4 메모 속 번호(병가 대체 200B)는 안 셈: " + m3);
const who = c("adm_fakeList", t).who || {};
ok(Object.keys(who).sort().join(",").indexOf("군포1|300A") >= 0 && who["안양1|200A"], "5 올인원 쪽 「누가 탔나」와 같은 노선: " + Object.keys(who).sort().join(","));
ok(mine("d1") === "군포1|200A,군포1|200B", "6 고정 기사는 예전 그대로 기본노선: " + mine("d1"));
end();
