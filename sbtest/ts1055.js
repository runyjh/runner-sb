// (S1055) 통장 내역 올리기의 「쿠팡 입금 예상액」이 자금배분 화면(세금계산서 합계 = (공급가 − 분실) + 부가세)과 달라, 분실이 있는 달은 딱 맞는 입금도 「차이」로 보이던 것
//  사용: node sbtest/ts1055.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR, "2026-12-21T10:00:00+09:00"), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
ok(s.imp().ok, "0 정산 자료 올림");
const plan = call("adm_stlFund", tok, "2026-11").deposit.plan, C = call("adm_stlMonth", tok, "2026-11", true).summary.company;
ok(plan > 0 && C.lossCp > 0 && plan === C.invTotal, "1 자금배분의 쿠팡 입금 계획 = 세금계산서 합계 (분실 있음): " + plan + " " + C.lossCp);
const dep = s.J("bkContext_([{ date: '2026-12-15' }]).deposits['2026-11']");
ok(dep === plan, "2 통장 올리기의 예상 입금액 = 자금배분 계획: " + dep + " ↔ " + plan);
const R = (date, io, amt, memo) => ({ bank: "카카오뱅크", acct: "3333-01-1234567", date: date, time: "09:00:00", io: io, amt: amt, bal: 0, memo: memo, kind: "" });
const pv = call("adm_bankPreview", tok, { rows: [R("2026-12-15", "입금", plan, "쿠팡풀필먼트서비스")] }), r0 = (pv.rows || [])[0] || {};
ok(pv.ok && r0.cat === "쿠팡 입금" && r0.ref === "2026-11", "3 딱 맞는 입금은 쿠팡 입금 · 11월로: " + r0.cat + " " + r0.ref);
ok(!/차이/.test(String(r0.hint || "")), "4 딱 맞는 입금에 「차이」 안내 없음: " + r0.hint);
const pv2 = call("adm_bankPreview", tok, { rows: [R("2026-12-15", "입금", plan - 50000, "쿠팡풀필먼트서비스")] }), r2 = (pv2.rows || [])[0] || {};
ok(/차이/.test(String(r2.hint || "")) && String(r2.hint).indexOf(String(plan).replace(/\B(?=(\d{3})+(?!\d))/g, ",")) >= 0, "5 5만 원 모자란 입금은 예전처럼 차이 안내(계산 금액 = 계획): " + r2.hint);
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
