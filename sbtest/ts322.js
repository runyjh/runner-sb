// (S322) 올인원 홈 검색 노선 줄의 「담당」: 퇴사 예정 기사가 마지막 근무일 전인데도 빠지던 것 (기사스케줄은 퇴사일까지 담당 · S29 · S307)
//  사용: node sbtest/ts322.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const l = lineOf("const dsOnDuty = (d, today) =>");
ok(!!l, "1 그날 담당인지 보는 함수가 있음");
let f = null; try { f = new Function(l + "\n return dsOnDuty;")(); } catch (e) { f = null; }
const T = "2026-12-01", g = (d) => (f ? f(d, T) : null);
ok(g({ workStatus: "재직" }) === true, "2 재직 → 담당");
ok(g({ workStatus: "퇴사", leaveDate: "2026-12-10" }) === true, "3 퇴사 예정(마지막 근무일 12/10) → 아직 담당");
ok(g({ workStatus: "퇴사", leaveDate: "2026-12-01" }) === true, "4 마지막 근무일 당일 → 담당");
ok(g({ workStatus: "퇴사", leaveDate: "2026-11-30" }) === false, "5 마지막 근무일이 지남 → 빠짐");
ok(g({ workStatus: "퇴사", leaveDate: "" }) === false, "6 퇴사일을 모르면 예전처럼 빠짐");
const w = lineOf("const who = (c, code) => (DSB.drv || [])");
ok(/dsOnDuty\(d, ymdLocal\(new Date\(\)\)\)/.test(w) && !/workStatus !== '퇴사'/.test(w), "7 홈 검색 노선 줄이 그 함수를 씀");
END();
