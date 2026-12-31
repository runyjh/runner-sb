// (S1076) 그해에 없는 53주차(2027년 53주)로 수행률 · 허위 배송을 저장하면 다음 해 1주 날짜로 들어가 한 해 내내 「가장 최근 주」로 남던 것
//  사용: node sbtest/ts1076.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const s = mk("2027-01-05T10:00:00+09:00"), t = s.tok, c = s.call;
c("adm_campSave", t, { name: "군포1캠프" });
const pf = (y, wk) => c("adm_perfSave", t, { year: y, wk: wk, file: "f", rows: [{ wk: wk, camp: "군포1캠프", code: "200_A", perf: "0.96", grade: "1등급", improve: "" }] });
const fk = (y, wk) => c("adm_fakeSave", t, { year: y, wk: wk, file: "f", rows: [{ wk: wk, wave: "W1", camp: "군포1", code: "200_A", rate: "6%", grade: "3" }] });
let r = pf(2026, 53);
ok(r.ok && String(r.weeks) === "2026-W53", "0 2026년 53주(12/27~1/2)는 있는 주 → 저장: " + JSON.stringify(r).slice(0, 90));
r = pf(2027, 53);
ok(r.ok === false && /53주차가 없습니다/.test(r.msg || ""), "1 2027년 53주 수행률은 거절: " + JSON.stringify(r).slice(0, 90));
ok(s.J("rpfAll_().filter(function (o) { return o.week === '2027-W53'; }).length") === 0, "2 2027-W53 줄이 저장되지 않음");
r = pf(2027, 1);
ok(r.ok && String(r.weeks) === "2027-W01", "3 2027년 1주는 저장");
r = pf(2027, 52);
ok(r.ok, "4 2027년 52주(마지막 주)는 저장");
r = fk(2026, 53);
ok(r.ok, "5 허위 배송 2026년 53주 저장: " + JSON.stringify(r).slice(0, 90));
r = fk(2027, 53);
ok(r.ok === false && /53주차가 없습니다/.test(r.msg || ""), "6 허위 배송 2027년 53주는 거절: " + JSON.stringify(r).slice(0, 90));
ok(s.J("fkAll_().filter(function (o) { return o.week === '2027-W53'; }).length") === 0, "7 허위 배송 2027-W53 줄이 저장되지 않음");
r = c("adm_perfSave", t, { year: 2027, wk: 2, file: "f", rows: [{ wk: 2, camp: "군포1캠프", code: "200_A", perf: "0.9", grade: "2등급", improve: "" }, { wk: 53, year: 2026, camp: "군포1캠프", code: "200_B", perf: "0.9", grade: "2등급", improve: "" }] });
ok(r.ok && r.weeks.length === 2, "8 줄마다 해가 적힌 파일(2026년 53주 + 2027년 2주)은 그대로 저장: " + JSON.stringify(r).slice(0, 110));
end();
