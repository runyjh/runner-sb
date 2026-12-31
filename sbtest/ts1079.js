// (S1079) 옮겨 갔다가 되돌아온 번호(200 → 300 → 200): 「지금 코드」가 서로 바뀌어 기사앱 캠프 전체 수행률에 두 번호가 뒤바뀌어 두 줄로 보이던 것
//  사용: node sbtest/ts1079.js <runner-allinone 폴더>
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
c("adm_routeSave", t, { campId: gid, code: "200A" });
s.setDrv("d1", { schCampId: gid, schCamp: "군포1캠프", baseRoute: "200A" });
const perf = (y, wk, code, grade) => c("adm_perfSave", t, { year: y, wk: wk, file: "f", rows: [{ wk: wk, camp: "군포1캠프", code: code, perf: "0.9", grade: grade + "등급", improve: "" }] });
perf(2026, 51, "200_A", 1); perf(2026, 52, "200_A", 1);
ok(c("adm_rcMove", t, { fromCampId: gid, fromNum: "200", toCampId: gid, toNum: "300", date: "2027-01-05" }, false).ok, "0 이관 200 → 300");
perf(2027, 1, "300_A", 2);
const head = (code) => { const h = s.J("rlnHead_(rlnEdges_(), '군포1', '" + code + "')"); return h.camp + "|" + h.code; };
ok(head("200A") === "군포1|300A", "1 한 번 옮긴 뒤: 200A 의 지금 코드 = 300A (예전 그대로): " + head("200A"));
s.at("2027-01-15T10:00:00");
ok(c("adm_rcMove", t, { fromCampId: gid, fromNum: "300", toCampId: gid, toNum: "200", date: "2027-01-15" }, false).ok, "2 이관 300 → 200 (되돌아옴)");
perf(2027, 2, "200_A", 4);
s.at("2027-01-20T10:00:00");
ok(head("200A") === "군포1|200A", "3 되돌아온 뒤 200A 의 지금 코드 = 200A: " + head("200A"));
ok(head("300A") === "군포1|200A", "4 300A 의 지금 코드 = 200A: " + head("300A"));
const r = c("api_myPerf", s.ev("createSession_('d1', false).token"));
const all = (r.campAll || []).map((x) => x.code + ":" + x.wk + ":" + x.grade).join(",");
ok(all === "200A:WK2:4", "5 기사앱 캠프 전체 = 200A 한 줄 · 가장 최근 주: " + all);
ok((r.routes || []).map((x) => x.code + ":" + x.weeks.map((w) => w.wk + "=" + w.grade).join(",")).join("|") === "200A:WK51=1,WK52=1,WK1=2,WK2=4", "6 내 노선 흐름은 예전 그대로 이어짐");
const E2 = "[{ date: '2027-01-05', kind: RLK.MOVE || '이관', fromCamp: '군포1', fromCode: '700A', toCamp: '군포1', toCode: '800A' }, { date: '', kind: RLK.MOVE || '이관', fromCamp: '군포1', fromCode: '800A', toCamp: '군포1', toCode: '700A' }]";
const h2 = s.J("rlnHead_(" + E2 + ", '군포1', '700A')");
ok(h2.code === "800A", "7 날짜를 모르는 되돌림은 예전처럼 따라가지 않음: " + h2.code);
end();
