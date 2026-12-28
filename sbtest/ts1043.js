// (S1043) 제안을 수락하면 맡긴 기사에게 같은 일로 알림이 두 건(「배차 확정」 + 「제안 수락」) 가던 것 — 「제안 수락 · 배차 확정되었습니다」 하나만
//  사용: node sbtest/ts1043.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2026-12-01T17:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const T = JSON.stringify(s.tok);
const tk = {}; ["d1", "d2", "d3"].forEach((d) => { tk[d] = s.ev("createSession_('" + d + "', false).token"); });
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프', rot: 'D1,D2' }); return adm_routeAll(" + T + ").camps[0].id; })()");
["200A", "200B", "300A", "400A"].forEach((r) => s.J("adm_routeSave(" + T + ", { campId: '" + C1 + "', code: '" + r + "' })"));
s.ev("(function () { ['d1','d2','d3'].forEach(function (id, i) { var o = driverById_(id); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', schCamp: '군포1캠프', baseRoute: i === 0 ? '200AB' : i === 1 ? '300A' : '', qualNo: '123456789' }); forgetDriver_(o); }); return 1; })()");
const cell = (id, d) => s.J("(schCellsOf_('" + id + "', ['" + d + "'])['" + d + "'] || '')");
const sch = (list) => call("adm_schSave", s.tok, list.map(([id, date, value]) => ({ row: id, date, value, old: cell(id, date) })));
const jobs = () => s.J("readAll_(SH.PJOB).map(function (j) { return { id: j.id, status: j.status, posterId: j.posterId, acceptedId: j.acceptedId, date: j.date, route: j.route }; })");
const apps = () => s.J("readAll_(SH.PAPP).map(function (a) { return { id: a.id, jobId: a.jobId, driverId: a.driverId, status: a.status }; })");
const alerts = () => s.J("readAll_(SH.PALERT).map(function (a) { return { driverId: a.driverId, kind: a.kind, jobId: a.jobId, title: a.title, text: a.text }; })");
const cnt = (f) => alerts().filter(f).length;
const give = (d, o) => { let r = call("api_pmGive", tk[d], o); for (let i = 0; i < 3 && r && !r.ok && (r.code === "URG" || r.code === "LOW"); i++) { o = Object.assign({}, o, r.code === "URG" ? { okUrg: r.add, okUrgBy: r.by || "" } : { okLow: true }); r = call("api_pmGive", tk[d], o); } return r; };
const offer = (date) => call("adm_pmCreate", s.tok, { posterId: "d1", mode: "offer", toId: "d2", kind: "야간", date: date, campId: C1, route: "200AB", price: "1200", okLow: true });
const stJ = (id) => (jobs().find((j) => j.id === id) || {}).status, stA = (id) => (apps().find((a) => a.id === id) || {}).status;
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const Ds = ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08"];

sch([].concat(...Ds.map((d) => [["d1", d, "200AB"], ["d2", d, "휴무"], ["d3", d, "휴무"]])));
let r = offer(Ds[0]); const J = r.id; const n0 = alerts().length;
r = call("api_pmOfferReply", tk.d2, J, true);
ok(r && r.ok === true, "0 제안 수락: " + JSON.stringify(r).slice(0, 120));
const nw = alerts().slice(n0);
ok(nw.filter((a) => a.driverId === "d1").length === 1, "1 맡긴 기사 알림은 한 건: " + JSON.stringify(nw.filter((a) => a.driverId === "d1").map((a) => a.kind)));
ok(nw.filter((a) => a.driverId === "d1" && a.kind === "offerOk").length === 1, "2 그 한 건은 「제안 수락」");
ok(nw.filter((a) => a.driverId === "d2" && a.kind === "accept").length === 1, "3 받은 기사 확정 알림은 그대로 한 건");
ok((jobs().find((j) => j.id === J) || {}).acceptedId === "d2", "4 배차 확정됨");
r = give("d1", { date: Ds[1], price: "1200" }); const J2 = r.ids[0]; call("api_pmApply", tk.d3, J2, ""); const A2 = apps().find((a) => a.jobId === J2);
const n1 = alerts().length; call("api_pmDecide", tk.d1, J2, A2.id, "accept");
ok(alerts().slice(n1).filter((a) => a.driverId === "d1" && a.kind === "picked").length === 1, "5 맡긴 기사가 직접 골라 확정할 때의 확정 알림(S202)은 그대로");
end();
