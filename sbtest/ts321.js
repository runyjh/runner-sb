// (S321) 올인원 기사스케줄 「담당 없음」 줄: 캠프를 안 적은 칸을 그날의 캠프가 아니라 지금 캠프로 읽던 것 (노선 변경 예약으로 캠프가 바뀌는 기사)
//  사용: node sbtest/ts321.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
// 기사 X: 지금 A캠프 · 12/05 부터 B캠프 (노선 변경 예약)
const X = { id: "X", name: "가", campId: "CA", camp: "가산1캠프", baseRoute: "100A", segs: [{ from: "2026-12-01", to: "2026-12-04", campId: "CA", camp: "가산1캠프", baseRoute: "100A" }, { from: "2026-12-05", to: "2026-12-31", campId: "CB", camp: "나산2캠프", baseRoute: "200A" }] };
const SD = { camps: [{ id: "CA", name: "가산1캠프" }, { id: "CB", name: "나산2캠프" }], drivers: [X], cells: { X: { "2026-12-03": "919C", "2026-12-07": "919C" } } };
const shortCamp = (n) => String(n || "").replace(/\s*캠프$/, "");
const drvAt = (d, dt) => { const sg = (d.segs || []).find((x) => dt >= x.from && dt <= x.to); return sg ? Object.assign({}, d, { campId: sg.campId, camp: sg.camp, baseRoute: sg.baseRoute }) : d; };
const isUnits = (v, rots) => { const m = String(v).match(/(\d{3,4}[A-Z])/); return m ? { [m[1]]: rots.slice() } : null; };
const mk = () => new Function("SD", "shortCamp", "drvAt", "isUnits", "unRotsOf", "SchedCalc", "unOffAt", "unDrvOfKey", fnSrc("function unCover0(cid, code, dt)") + "\n return unCover0;")(SD, shortCamp, drvAt, isUnits, () => ["D1", "D2", "F3"], { routeExpand: (c) => [String(c)] }, () => false, (k) => ({ d: X, pm: false }));
const un = mk(), who = (cid, dt) => un(cid, "919C", dt).who.length;
ok(who("CA", "2026-12-03") === 1 && who("CB", "2026-12-03") === 0, "1 옮기기 전 날: 캠프 없는 칸 = A캠프 노선 (그대로)");
ok(who("CB", "2026-12-07") === 1, "2 옮긴 뒤 날: 캠프 없는 칸 = 그날의 캠프(B) 노선을 뛰는 것으로");
ok(who("CA", "2026-12-07") === 0, "3 옮긴 뒤 날: 옛 캠프(A)의 같은 번호 노선을 뛰는 것으로 잡지 않음");
const uaValue = new Function("SD", "shortCamp", "drvAt", "UA", "unRotsOf", "uaFull", fnSrc("function uaValue(d)") + "\n return uaValue;");
const val = (cid, dt) => uaValue(SD, shortCamp, drvAt, { cid: cid, dt: dt, code: "919C", rots: ["D1", "D2", "F3"], sub: "" }, () => ["D1", "D2", "F3"], () => true)(X);
ok(val("CA", "2026-12-07") === "가산1 919C", "4 담당 없음 창: 옮긴 뒤 날 옛 캠프 노선에 넣으면 캠프 이름을 붙임 — " + val("CA", "2026-12-07"));
ok(val("CB", "2026-12-07") === "919C" && val("CA", "2026-12-03") === "919C", "5 그날의 캠프 노선이면 캠프 이름 없이 (그대로)");
END();
