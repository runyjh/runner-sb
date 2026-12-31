// (S1075) 번호를 다시 쓴 노선(이관 뒤 같은 번호의 정지 줄 + 사용 줄)은 기사 안내 · 메모만 고쳐도 「이미 있는 노선코드」로 막히던 것
//  사용: node sbtest/ts1075.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const s = mk("2027-01-05T10:00:00+09:00"), t = s.tok, c = s.call;
c("adm_campSave", t, { name: "군포1캠프" });
const gid = c("adm_routeAll", t).camps[0].id;
c("adm_routeSave", t, { campId: gid, code: "200A" }); c("adm_routeSave", t, { campId: gid, code: "400A" }); c("adm_routeSave", t, { campId: gid, code: "500A" });
ok(c("adm_rcMove", t, { fromCampId: gid, fromNum: "200", toCampId: gid, toNum: "300", date: "2027-01-05" }, false).ok, "0 이관 200 → 300");
s.at("2027-01-15T10:00:00");
ok(c("adm_rcMove", t, { fromCampId: gid, fromNum: "400", toCampId: gid, toNum: "200", date: "2027-01-15" }, false).ok, "1 이관 400 → 200 (번호 다시 쓰기)");
const R = () => c("adm_routeAll", t).routes;
let live = R().find((r) => r.code === "200A" && r.status === "사용"), dead = R().find((r) => r.code === "200A" && r.status !== "사용");
ok(live && dead, "2 같은 번호의 사용 줄 · 정지 줄이 함께 있음");
let r = c("adm_routeSave", t, { id: live.id, seen: live.updatedAt, guide: "입차 21:30" });
ok(r.ok && r.route.guide === "입차 21:30", "3 사용 중인 200A 의 기사 안내 저장: " + JSON.stringify(r).slice(0, 90));
live = R().find((x) => x.id === live.id);
r = c("adm_routeSave", t, { id: live.id, seen: live.updatedAt, memo: "메모" });
ok(r.ok && r.route.memo === "메모", "4 사용 중인 200A 의 메모 저장: " + JSON.stringify(r).slice(0, 90));
r = c("adm_routeSave", t, { id: dead.id, seen: dead.updatedAt, memo: "옛 메모" });
ok(r.ok, "5 정지된 옛 200A 의 메모 저장: " + JSON.stringify(r).slice(0, 90));
dead = R().find((x) => x.id === dead.id);
r = c("adm_routeSave", t, { id: dead.id, seen: dead.updatedAt, status: "사용" });
ok(r.ok === false && /이미 있는 노선코드/.test(r.msg || ""), "6 정지 줄을 다시 「사용」으로 켜는 것은 여전히 막음(사용 중인 같은 번호가 있음): " + JSON.stringify(r).slice(0, 90));
const five = R().find((x) => x.code === "500A");
r = c("adm_routeSave", t, { id: five.id, seen: five.updatedAt, code: "200A" });
ok(r.ok === false && /이미 있는 노선코드/.test(r.msg || ""), "7 다른 노선을 같은 번호로 바꾸는 것은 여전히 막음: " + JSON.stringify(r).slice(0, 90));
r = c("adm_routeSave", t, { campId: gid, code: "200A" });
ok(r.ok === false, "8 같은 번호 새로 등록도 여전히 막음");
end();
