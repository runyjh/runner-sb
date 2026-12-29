// (S1057) 정산 달 글자에 공백이 붙어 오면(「2026-11 」) 검사는 통과하고 마감 줄은 「2026-11」로 저장돼, 진짜 11월이 빈 내용으로 마감되던 것
//  사용: node sbtest/ts1057.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
s.imp(); const n0 = call("adm_stlMonth", tok, "2026-11", true).summary.drivers.length;
ok(n0 === 2, "0 정산 2명");
["2026-11 ", " 2026-11", "2026-11\n"].forEach((m, i) => { const r = call("adm_stlClose", tok, m, true); ok(!r.ok, "1-" + i + " 공백 붙은 달 마감은 거절: " + JSON.stringify(r).slice(0, 80)); });
const S1 = call("adm_stlMonth", tok, "2026-11", true).summary;
ok(!S1.closed && S1.drivers.length === 2, "2 진짜 11월은 안 닫히고 그대로: " + S1.closed + " " + S1.drivers.length);
ok(s.J("stlRead_('stl_close').length") === 0, "3 마감 줄 없음");
ok(s.J("[stlMonthOk_('2026-11'), stlMonthOk_('2026-01'), stlMonthOk_('2026-12')].join()") === "true,true,true", "4 진짜 달은 통과");
ok(s.J("[stlMonthOk_('2026-13'), stlMonthOk_('2026-00'), stlMonthOk_(202611), stlMonthOk_(null), stlMonthOk_('2026-11 ')].join()") === "false,false,false,false,false", "5 13월 · 00월 · 숫자 · 빈 값 · 공백 붙은 달은 거절");
const c = call("adm_stlClose", tok, "2026-11", true), S2 = call("adm_stlMonth", tok, "2026-11", true).summary;
ok(c.ok && S2.closed && S2.drivers.length === 2, "6 보통 마감은 그대로(2명 그대로): " + JSON.stringify(c).slice(0, 80));
ok(call("adm_stlClose", tok, "2026-11", false).ok, "7 마감 풀기 그대로");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
