// (S1077) 누적 묶음이 없는 일별 가중요인 파일을 올리면 수집 · 업로드 기록 제목이 「가중요인 업로드 (-1/26~0/0)」으로 깨지던 것
//  사용: node sbtest/ts1077.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const s = mk("2027-01-05T10:00:00+09:00"), t = s.tok, c = s.call;
c("adm_campSave", t, { name: "군포1캠프" });
const titles = () => s.J("readAll_(SH.MAILLOG).map(function (o) { return String(o.file); })");
let r = c("adm_fbSave", t, { file: "f", blocks: [{ kind: "일별", date: "2027-01-02", rows: [{ camp: "군포1", code: "200_A", f1pct: "96%", f1: "해당", f2pct: "0.5", f2: "미해당" }] }] });
ok(r.ok && r.added === 1, "0 일별 묶음만 든 파일 저장: " + JSON.stringify(r).slice(0, 90));
let T = titles();
ok(T.length === 1 && T[0] === "가중요인 업로드 (일별)", "1 기록 제목: " + JSON.stringify(T));
ok(!/-1\/|0\/0|NaN/.test(T.join(" ")), "2 깨진 날짜 글자가 없음: " + JSON.stringify(T));
r = c("adm_fbSave", t, { file: "g", blocks: [{ kind: "누적", from: "2026-12-26", to: "2027-01-03", rows: [{ camp: "군포1", code: "200_A", f1pct: "96%", f1: "해당", f2pct: "0.5", f2: "미해당" }] }] });
ok(r.ok, "3 누적 묶음 파일 저장: " + JSON.stringify(r).slice(0, 90));
T = titles();
ok(T.some((x) => x === "가중요인 업로드 (12/26~1/3)"), "4 누적 파일의 제목은 예전 그대로: " + JSON.stringify(T));
end();
