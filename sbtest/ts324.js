// (S324) 기사앱 내 스케줄 한 달: 빈칸인 날 내 노선을 품앗이로 모두 맡겼는데(배차 확정) 「예정 · 출근」 점선 · 「예정 N일」 · 「아직 확정 전입니다」가 그대로 나오던 것
//  사용: node sbtest/ts324.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ix.indexOf(sig); return a < 0 ? "" : ix.slice(a, ix.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const gv = fnSrc("const pmGaveOf = (r, d) =>");
const src = [lineOf("const brAt = (r, d) =>"), lineOf("const cpAt = (r, d) =>"), fnSrc("function schParse(v, baseRoute, homeCamp)"), fnSrc("function pmOfDay(r, d)"), fnSrc("function pmCell(r, d, pc)"), fnSrc("function pmSame(r, d, pc)"), fnSrc("function pmCodesJoin(arr)"), gv ? gv + ";" : "", lineOf("const pmGaveAll = (r, d) =>"), lineOf("const planOf = (r, d) =>")].join("\n");
let planOf = null; try { planOf = new Function("pmGroupDay", "PMI", "escH", "fullRot", src + "\n return typeof planOf === 'function' ? planOf : null;")(() => [], "", (x) => x, () => "D1D2"); } catch (e) { console.log(String(e)); planOf = null; }
ok(!!planOf, "1 그날의 예정을 정하는 함수가 있음");
const P = { v: "출근", k: "fix" }, OFF = { v: "고정휴무", k: "fix" }, PAT = { v: "강서1 529B", k: "pat" };
const G = (route, camp, st) => ({ id: "j" + route, role: "맡김", status: st || "확정", route, camp: camp || "시흥2" });
const PAT2 = { v: "강서1 529AB", k: "pat" };
const r = { camp: "시흥2", baseRoute: "212AB", cells: {}, plan: { d1: P, d2: P, d3: P, d4: P, d5: OFF, d6: PAT, d7: P, d8: P, d9: PAT, d10: PAT2 },
  pumasi: { d1: [G("212AB")], d2: [G("212A")], d3: [G("212A"), G("212B")], d4: [G("212AB", "", "지원")], d5: [G("212AB")], d6: [G("529B", "강서1 캠프")], d7: [G("212AB", "강서1")], d9: [G("529B")], d10: [G("529A", "강서1")] } };
const g = (d) => (planOf ? planOf(r, d) : "(없음)");
ok(g("d1") === null, "2 빈칸 · 내 노선(212AB)을 통째로 맡김(확정) → 예정 아님");
ok(g("d2") && g("d2").v === "212B" && g("d2").k === "fix", "3 빈칸 · 일부(212A)만 맡김 → 예정은 남은 노선(212B)만");
ok(g("d3") === null, "4 빈칸 · 코드별로 나눠 모두 맡김(212A + 212B) → 예정 아님");
ok(g("d4") === P, "5 아직 확정 전인 일감 → 예정 그대로");
ok(g("d5") === OFF, "6 예정이 고정휴무인 날 → 그대로");
ok(g("d6") === null, "7 패턴 예정(강서1 529B)을 그 캠프에서 맡김 → 예정 아님");
ok(g("d7") === P, "8 다른 캠프의 같은 번호 노선을 맡긴 것 → 예정 그대로");
ok(g("d8") === P, "9 품앗이 없는 날 → 예정 그대로");
ok(g("d9") === PAT, "10 패턴 예정(강서1)인데 내 캠프(시흥2) 529B 를 맡긴 것 → 예정 그대로");
ok(g("d10") && g("d10").v === "강서1 529B" && g("d10").k === "pat", "10-2 패턴 예정(강서1 529AB)에서 529A 만 맡김 → 「강서1 529B」");
ok(/pmGaveAll\(r, d\) \? '품앗이로 맡김'/.test(fnSrc("function monthDsel(r)")), "11 날짜 카드: 그런 날은 「품앗이로 맡김」 (내 캠프 화면과 같은 말)");
END();
