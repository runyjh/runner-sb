// (S1082) 명의 계정(같은 근무자 연결)으로 들어온 기사: 공지 · 지시사항을 본 기록은 근무자 이름으로 적히는데(api_seen · S118)
//  「이미 본 것」을 돌려줄 때는 명의 ID 로 읽어 늘 빈 목록 → 다른 폰 · 앱 자료를 지운 뒤에 이미 확인한 중요 공지 창 · 지시사항 창이 다시 떴음
//  사용: node sbtest/ts1082.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2027-01-02T10:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const dtok = (id) => s.ev("createSession_(\x27" + id + "\x27, false).token");
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { workerId: 'd1' }); forgetDriver_(o); _schLk = null; return 1; })()");
call("adm_noticeSave", s.tok, { title: "시험 공지", body: "내용", important: true });
const nid = (call("adm_noticeList", s.tok).notices || [])[0].id;
const t1 = dtok("d1"), t2 = dtok("d2"), t3 = dtok("d3");
ok(JSON.stringify(call("api_notices", t2).seenIds) === "[]", "1 처음에는 본 공지 없음");
ok(call("api_seen", t2, [{ k: "notice", key: nid }]).ok === true, "2 명의 계정으로 공지를 봄");
ok(s.J("readAll_(SH.SEEN).filter(function (o) { return o.kind === 'notice'; }).map(function (o) { return o.driverId; })").join() === "d1", "3 본 기록은 근무자 이름으로 적힘(S118 그대로)");
ok((call("api_notices", t2).seenIds || []).join() === nid, "4 명의 계정으로 다시 열면 그 공지가 「이미 봄」으로 돌아옴 — " + JSON.stringify(call("api_notices", t2).seenIds));
ok((call("api_notices", t1).seenIds || []).join() === nid, "5 근무자 본인 계정도 그대로");
ok(JSON.stringify(call("api_notices", t3).seenIds) === "[]", "6 연결 없는 다른 기사에게는 섞이지 않음");
call("api_seen", t3, [{ k: "notice", key: nid }]);
ok((call("api_notices", t3).seenIds || []).join() === nid, "7 연결 없는 기사는 예전 그대로 자기 기록");
call("api_seen", t2, [{ k: "inst", key: "2027-01-02|abc" }]);
const ms = call("api_mySchedule", t2);
ok(ms.ok === true && (ms.instSeen || []).join() === "2027-01-02|abc", "8 지시사항도 명의 계정에 「이미 봄」으로 — " + JSON.stringify(ms.instSeen));
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
