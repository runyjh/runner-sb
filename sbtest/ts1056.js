// (S1056) 통장 내역: 달력에 없는 날짜(02-30 · 13월) · 날짜가 아닌 글자 줄이 「2026-13」 같은 달로 저장돼 목록에 안 나오고, 그 한 줄 때문에 파일 전체의 쿠팡 입금 자동 맞춤이 안 되던 것
//  사용: node sbtest/ts1056.js <runner-allinone 폴더>
const path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = require("./_stlbase.js").mk(SRCDIR, "2026-12-21T10:00:00+09:00"), call = s.call, tok = s.tok;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
s.imp(); const plan = call("adm_stlFund", tok, "2026-11").deposit.plan;
const R = (date, io, amt, memo) => ({ bank: "카카오뱅크", acct: "3333-01-1234567", date: date, time: "", io: io, amt: amt, bal: 0, memo: memo, kind: "" });
const good = [R("2026-12-15", "입금", plan, "쿠팡풀필먼트서비스"), R("2026-12-03", "출금", 55000, "주유소"), R("2028-02-29", "출금", 100, "윤년")];
const bad = [R("2026-02-30", "출금", 1000, "없는날"), R("2026-13-01", "출금", 1000, "13월"), R("내일", "출금", 1000, "글자")];
const pv = call("adm_bankPreview", tok, { rows: good.concat(bad) }), rows = pv.rows || [];
ok(pv.ok && rows.length === 3, "1 없는 날짜 · 글자 줄 3개는 빠지고 3줄만: " + rows.length + " " + (pv.msg || ""));
ok(rows.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.date)) && !rows.some((r) => /없는날|13월|글자/.test(r.memo)), "2 남은 줄은 모두 진짜 날짜");
const d0 = rows.filter((r) => /쿠팡/.test(r.memo))[0] || {};
ok(d0.cat === "쿠팡 입금" && d0.ref === "2026-11", "3 나쁜 줄이 섞여 있어도 쿠팡 입금 자동 맞춤: " + d0.cat + " " + d0.ref);
ok(rows.some((r) => r.date === "2028-02-29"), "4 윤년 2-29 는 그대로 받음");
const only = call("adm_bankPreview", tok, { rows: bad });
ok(!only.ok && /읽은 거래 줄이 없습니다/.test(String(only.msg || only.THROW || "")), "5 나쁜 줄뿐이면 「읽은 거래 줄이 없습니다」: " + JSON.stringify(only).slice(0, 80));
const sv = call("adm_bankSave", tok, { rows: rows.concat([{ key: "k3", date: "2031-99-99", io: "출금", amt: 5, memo: "z", cat: "유류비" }, { key: "k4", date: "2026-02-30", io: "출금", amt: 5, memo: "y", cat: "유류비" }]), bankName: "", opt: { payCheck: true, deposit: true, expense: true } });
const months = s.J("Object.keys(stlIndex_('stl_bankrows').m)");
ok(sv.ok && months.every((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)) && months.indexOf("2026-12") >= 0, "6 저장된 달은 진짜 달뿐: " + JSON.stringify(months));
ok(call("adm_bankList", tok, "2026-12").rows.length === 2, "7 12월 목록 2줄");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
