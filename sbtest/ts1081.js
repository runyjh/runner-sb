// (S1081) 이관이 적용된 「뒤에」 캠프 이름을 바꾸면 옛 번호 자료 → 새 번호 계보가 끊기던 것 (옮겨 간 쪽 · 받은 쪽 캠프 모두) — 이관은 그때 이름으로 · 이미 옮겨 간 번호의 「캠프 이름 변경」 줄은 뺌
//  사용: node sbtest/ts1078.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const mk = (now) => { const s = M.start(SRCDIR, now); s.call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } }; s.at = (k) => s.ev("Date.__setClock(function () { return " + Date.parse(k + "+09:00") + "; }); 1"); s.setDrv = (id, f) => s.ev("(function () { var o = driverById_(\x27" + id + "\x27); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); return 1; })()"); return s; };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };

const run = (which) => {
  const s = mk("2026-12-10T10:00:00+09:00"), t = s.tok, c = s.call;
  c("adm_campSave", t, { name: "가나1캠프" }); c("adm_campSave", t, { name: "다라1캠프" });
  const camps = c("adm_routeAll", t).camps, A = camps.find((x) => x.name === "가나1캠프"), B = camps.find((x) => x.name === "다라1캠프");
  c("adm_routeSave", t, { campId: A.id, code: "110A" }); c("adm_routeSave", t, { campId: A.id, code: "120A" });
  c("adm_perfSave", t, { year: 2026, wk: 48, file: "a", rows: [{ camp: "가나1", code: "110A", perf: 95, grade: 1 }, { camp: "가나1", code: "120A", perf: 95, grade: 1 }] });
  const head = (cp, cd) => { const h = s.J("rlnHead_(rlnEdges_(), '" + cp + "', '" + cd + "')"); return h.camp + "|" + h.code; };
  const chain = (cp, cd) => s.J("rlnChain_(rlnEdges_(), '" + cp + "', '" + cd + "')").map((x) => x.camp + "|" + x.code).join(",");
  if (which === "before") { s.at("2026-12-05T10:00:00"); }
  const ren = (o, name) => c("adm_campSave", t, { id: o.id, seen: c("adm_routeAll", t).camps.find((x) => x.id === o.id).updatedAt, name: name, address: o.address, memo: o.memo });
  if (which === "before") { ok(ren(A, "가나9캠프").ok, which + " 0 이관 전에 이름 바꿈"); s.at("2026-12-10T10:00:00"); }
  let r = c("adm_rcMove", t, { fromCampId: A.id, fromNum: "110", toCampId: B.id, toNum: "212", date: "2026-12-10" }, false);
  ok(r.ok, which + " 1 이관 110 → 다라1 212: " + JSON.stringify(r).slice(0, 80));
  s.at("2026-12-20T10:00:00");
  c("adm_perfSave", t, { year: 2026, wk: 51, file: "b", rows: [{ camp: "다라1", code: "212A", perf: 90, grade: 1 }] });
  s.at("2027-01-01T10:00:00");
  if (which === "from") ok(ren(A, "가나9캠프").ok, which + " 2 옮겨 간 쪽 캠프 이름 바꿈");
  if (which === "to") ok(ren(B, "다라9캠프").ok, which + " 2 받은 쪽 캠프 이름 바꿈");
  const nb = which === "to" ? "다라9" : "다라1";
  ok(head("가나1", "110A") === nb + "|212A", which + " 3 옛 이름 110A 의 지금 코드 = " + nb + "|212A: " + head("가나1", "110A"));
  ok(chain(nb, "212A").indexOf("가나1|110A") >= 0, which + " 4 새 번호의 옛 코드에 가나1|110A: " + chain(nb, "212A"));
  if (which !== "to") ok(head("가나1", "120A") === (which === "none" ? "가나1" : "가나9") + "|120A", which + " 5 안 옮긴 번호는 이름 변경만 따라감: " + head("가나1", "120A"));
  if (which === "from") ok(head("가나9", "110A") === "가나9|110A" || head("가나9", "110A") === "다라1|212A", which + " 6 새 이름 110A 는 엉뚱한 곳으로 안 감: " + head("가나9", "110A"));
};
["from", "to", "before", "none"].forEach(run);
end();
