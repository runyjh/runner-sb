// (S1074) 올인원 미확인 목록: 안 읽은 자료 요청 · 마감보고 · 시험 알림이 「품앗이 알림」으로 세어지던 것 (알림의 메뉴 규칙 alertMenuOf_ 는 품앗이가 아니라고 함)
//  사용: node sbtest/ts1074.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2026-12-01T17:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const list = () => JSON.stringify(call("adm_seenList", s.tok));
const add = (id, kind, jobId) => s.ev("pmAlertAdd_([{ driverId: '" + id + "', name: '기사', jobId: '" + jobId + "', kind: '" + kind + "', title: '제목 " + kind + "', text: '내용 " + kind + "' }]); 1");
ok(list().indexOf("품앗이 알림") < 0, "0 처음에는 품앗이 알림 없음");
let r = call("adm_docReq", s.tok, { driverIds: ["d1"], typeId: "med", reason: "사유", due: "auto" });
ok(r.ok, "1 자료 요청 보냄: " + JSON.stringify(r).slice(0, 80));
ok(s.J("readAll_(SH.PALERT).filter(function (a) { return a.kind === 'doc'; }).length") === 1, "2 자료 요청 알림이 알림함에 있음");
ok(list().indexOf("품앗이 알림") < 0, "3 자료 요청 알림은 품앗이 알림으로 안 셈");
add("d1", "eod", "EOD-2026-12-01"); add("d1", "night", ""); add("d1", "test", "");
ok(list().indexOf("품앗이 알림") < 0, "4 마감보고 · 밤 묶음 · 시험 알림도 품앗이 알림으로 안 셈");
add("d2", "accept", "PJ-1");
const L = list();
ok(L.indexOf("품앗이 알림 1") >= 0, "5 품앗이 알림(배차 확정)은 그대로 셈: " + L.slice(0, 200));
ok(L.indexOf("품앗이 알림 2") < 0 && L.indexOf("품앗이 알림 4") < 0, "6 품앗이 알림 수에 다른 알림이 섞이지 않음");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
