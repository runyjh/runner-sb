// (S368) 올인원 산재/고용: 공단 양식 대조 직후 · 입직신고 엑셀을 다시 받은 직후 화면의 입직신고일 · 제출일이 서버에 저장된 날짜와 다르던 것
//  서버(adm_insEnrSync): 상태가 같을 때만 예전 날짜를 잇고, 아니면 보낸 날짜 → 오늘
//  사용: node sbtest/ts368.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
// 1) 대조 직후: 「신고중(제출 11-20)」 → 양식에 이름이 생겨 「완료」(양식에 취득일 없음) → 서버는 오늘
{
  const l = lineOf("IR.rows.forEach((x) => { const it = m[x.driverId];"), l2 = lineOf("if (IY.info) IY.info.drivers.forEach((d) => { const it = m[d.driverId];");
  ok(!!l && !!l2, "대조 뒤 화면 반영 줄을 찾음");
  const IR = { rows: [{ driverId: "a", enr: "신고중", enrAt: "2026-11-20" }, { driverId: "b", enr: "완료", enrAt: "2026-10-01" }, { driverId: "c", enr: "", enrAt: "" }, { driverId: "d", enr: "완료", enrAt: "2026-09-09" }] };
  const IY = { info: { drivers: JSON.parse(JSON.stringify(IR.rows)) } };
  const m = { a: { enr: "완료", enrAt: "" }, b: { enr: "완료", enrAt: "2026-10-01" }, c: { enr: "완료", enrAt: "2026-08-01" }, d: { enr: "대상" } };
  try { new Function("IR", "IY", "m", "dToday", l + "\n" + l2)(IR, IY, m, () => "2026-12-01"); } catch (e) { ok(false, "실행 오류 " + e.message); }
  for (const [nm, L] of [["월별", IR.rows], ["연간", IY.info.drivers]]) {
    ok(L[0].enr === "완료" && L[0].enrAt === "2026-12-01", nm + ": 제출함 → 완료(양식에 취득일 없음)는 오늘 (제출일을 잇지 않음) — " + L[0].enrAt);
    ok(L[1].enrAt === "2026-10-01" && L[2].enrAt === "2026-08-01" && L[3].enr === "대상" && L[3].enrAt === "", nm + ": 원래 완료 · 양식 취득일 · 대상은 예전대로");
  }
}
// 2) 입직신고 엑셀을 다시 받음: 이미 「제출함」인 기사는 예전 제출일 그대로 (서버와 같게)
{
  const l = lineOf("IR.rows.forEach((x) => { if (ids.includes(x.driverId)) { x.enr"), l2 = lineOf("if (IY.info) IY.info.drivers.forEach((d) => { if (ids.includes(d.driverId)) { d.enr");
  const A = lineOf("if (ids.includes(x.driverId)) { x.enrAt = (x.enr"), B = lineOf("if (ids.includes(d.driverId)) { d.enrAt = (d.enr");
  const IR = { rows: [{ driverId: "a", enr: "신고중", enrAt: "2026-11-20" }, { driverId: "b", enr: "대상", enrAt: "" }] }, IY = { info: { drivers: JSON.parse(JSON.stringify(IR.rows)) } };
  try { new Function("IR", "IY", "ids", "td", (A || l) + "\n" + (B || l2))(IR, IY, ["a", "b"], "2026-12-01"); } catch (e) { ok(false, "실행 오류 " + e.message); }
  for (const [nm, L] of [["월별", IR.rows], ["연간", IY.info.drivers]]) ok(L[0].enr === "신고중" && L[0].enrAt === "2026-11-20" && L[1].enr === "신고중" && L[1].enrAt === "2026-12-01", nm + ": 다시 받은 기사는 예전 제출일 · 처음 받은 기사는 오늘 — " + L[0].enrAt);
}
done();
