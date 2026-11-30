// (S320) 기사앱 내 스케줄 한 달: 빈칸인데 확정된 품앗이를 뛰는 날이 「예정 N일」에 세어지고 날짜 카드에 「예정 · 바뀔 수 있음」으로 나오던 것
//  사용: node sbtest/ts320.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ix.indexOf(sig); return a < 0 ? "" : ix.slice(a, ix.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const gv = fnSrc("const pmGaveOf = (r, d) =>"); // (S324) 맡긴 날 판정이 더해짐 — 함께 읽음
const src = [lineOf("const brAt = (r, d) =>"), lineOf("const cpAt = (r, d) =>"), fnSrc("function schParse(v, baseRoute, homeCamp)"), fnSrc("function pmOfDay(r, d)"), fnSrc("function pmCell(r, d, pc)"), fnSrc("function pmSame(r, d, pc)"), fnSrc("function pmCodesJoin(arr)"), gv ? gv + ";" : "", lineOf("const pmGaveAll = (r, d) =>"), lineOf("const planOf = (r, d) =>")].join("\n");
let planOf = null; try { planOf = new Function("pmGroupDay", "PMI", "escH", "fullRot", src + "\n return typeof planOf === 'function' ? planOf : null;")(() => [], "", (x) => x, () => "D1D2"); } catch (e) { planOf = null; }
ok(!!planOf, "1 그날의 예정을 정하는 함수가 있음");
const P = { v: "출근", k: "fix" };
const r = { cells: { d4: "출근" }, plan: { d1: P, d2: P, d3: P, d4: P, d5: P }, pumasi: { d2: [{ id: "j1", role: "수행", status: "확정" }], d3: [{ id: "j2", role: "수행", status: "지원" }], d5: [{ id: "j3", role: "맡김", status: "확정" }] } };
const g = (d) => (planOf ? planOf(r, d) : "(없음)");
ok(g("d1") === P, "2 빈칸 · 품앗이 없음 → 예정 그대로");
ok(g("d2") === null, "3 빈칸 · 확정 품앗이를 뛰는 날 → 예정 아님");
ok(g("d3") === P, "4 빈칸 · 지원만 한 날(확정 전) → 예정 그대로");
ok(g("d4") === null, "5 칸이 적힌 날 → 예정 아님 (그대로)");
ok(g("d5") === P, "6 노선이 안 적힌 맡긴 일감은 그대로 (모두 맡긴 날은 S324 · ts324)");
ok(/const pl = planOf\(r, d\),/.test(fnSrc("function renderMonth(r)")) && /const pl = planOf\(r, d\);/.test(fnSrc("function monthDsel(r)")), "7 달력 · 날짜 카드가 같은 함수를 씀");
END();
