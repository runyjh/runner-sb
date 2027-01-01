// (S1080) 캠프 이름이 다른 캠프 이름의 앞부분과 같을 때(군포1 · 군포11) 칸 「군포11 200A」 의 캠프를 목록 순서에 따라 군포1 로 읽던 것 → 긴 이름이 이김
//  사용: node sbtest/ts1078.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const s = mk("2027-01-01T10:00:00+09:00"), t = s.tok, c = s.call;
c("adm_campSave", t, { name: "안양1캠프" }); c("adm_campSave", t, { name: "군포11캠프" }); c("adm_campSave", t, { name: "군포1캠프" }); /* 짧은 이름이 목록 뒤 */
const camps = c("adm_routeAll", t).camps, id = (n) => camps.find((x) => x.name === n).id;
c("adm_routeSave", t, { campId: id("군포11캠프"), code: "200A" }); c("adm_routeSave", t, { campId: id("군포1캠프"), code: "200A" }); c("adm_routeSave", t, { campId: id("안양1캠프"), code: "300A" });
s.setDrv("d3", { schCampId: id("안양1캠프"), schCamp: "안양1캠프", baseRoute: "", driverType: "백업" });
s.setDrv("d1", { schCampId: id("군포1캠프"), schCamp: "군포1캠프", baseRoute: "200A" });
c("adm_schWeek", t, "2026-12-27");
let r = c("adm_schSave", t, [{ row: "d3", date: "2026-12-29", value: "군포11 200A", old: "" }, { row: "d3", date: "2026-12-30", value: "군포1 200A", old: "" }, { row: "d3", date: "2026-12-31", value: "300A", old: "" }]);
ok(r.ok, "0 백업 기사 칸 넣음: " + JSON.stringify(r).slice(0, 80));
const sess = s.ev("createSession_('d3', false).token");
const ranRaw = s.J("rpfRanRoutes_('d3', '안양1', '')"), ran = (ranRaw.routes || []).map((x) => x.camp + "|" + x.code + ":" + x.days).sort().join(",");
ok(ran === "군포11|200A:1,군포1|200A:1,안양1|300A:1", "1 입차한 노선: 군포11 칸은 군포11 로 · 군포1 칸은 군포1 로: " + ran);
const wd = s.J("rpfWorkDays_('d3', '안양1', '')").perRoute;
ok(wd["군포11|200A"] === 1 && wd["군포1|200A"] === 1, "2 출근일도 캠프마다 하루씩: " + JSON.stringify(wd));
r = c("adm_fakeSave", t, { year: 2026, wk: 53, file: "f", rows: [
  { wk: 53, wave: "W1", camp: "군포11", code: "200_A", rate: "6%", grade: "4" }, { wk: 53, wave: "W1", camp: "군포1", code: "200_A", rate: "0%", grade: "1" }, { wk: 53, wave: "W1", camp: "안양1", code: "300_A", rate: "0%", grade: "1" }] });
ok(r.ok, "3 허위 배송 자료 넣음: " + JSON.stringify(r).slice(0, 80));
const mine = (c("api_myFake", sess).routes || []).map((x) => x.camp + "|" + x.code).sort().join(",");
ok(mine === "군포11|200A,군포1|200A,안양1|300A", "4 기사앱 허위 배송: 탄 세 노선 모두(군포11 포함): " + mine);
const who = c("adm_fakeList", t).who || {};
ok(who["군포11|200A"] && who["군포11|200A"].length === 1, "5 올인원 「누가 탔나」: 군포11 200A 에 백업 기사: " + JSON.stringify(Object.keys(who)));
ok((who["군포1|200A"] || []).length <= 2, "6 군포1 200A 는 그날 탄 사람만: " + JSON.stringify((who["군포1|200A"] || []).length));
end();
