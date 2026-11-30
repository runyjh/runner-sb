// (S313) 대체 인원 목록(칸 입력 창 · 담당 없음 창)이 날짜가 아니라 상태로 걸러, 퇴사 예정 기사가 퇴사일 전인데도 안 나오던 것
//  사용: node sbtest/ts313.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const gone = lineOf("const drvGone = (d, dt) =>");
const D = [
  { id: "A", name: "가", status: "승인", workStatus: "재직", campId: "C1" },
  { id: "B", name: "나", status: "승인", workStatus: "퇴사", leaveDate: "2026-12-11", campId: "C1" }, // 12/10 까지 근무
  { id: "C", name: "다", status: "승인", workStatus: "휴직", campId: "C1" },
  { id: "E", name: "라", status: "승인", workStatus: "퇴사", leaveDate: "2026-12-01", campId: "C1" },
];
const mkUa = (dt) => new Function("SD", "UA", "sget", "uaFree", "koSort", gone + "\n" + fnSrc("function uaCands()") + "\n return uaCands().map((x) => x.d.id).sort().join('');")({ drivers: D }, { dt: dt, cid: "C1" }, () => "휴무", () => true, (a, b) => String(a).localeCompare(String(b)));
ok(mkUa("2026-12-05") === "AB", "1 담당 없음 창: 퇴사일 전 날에는 퇴사 예정 기사도 나옴 (휴직 · 이미 퇴사는 빠짐) — " + mkUa("2026-12-05"));
ok(mkUa("2026-12-12") === "A", "2 담당 없음 창: 퇴사일 뒤 날에는 빠짐");
const mkCe = (dt) => new Function("SD", "CE", "sget", "CE_OFF", "pmMark", "koSort", gone + "\n" + fnSrc("function ceAlts()") + "\n return ceAlts().map((x) => x.d.id).sort().join('');")({ drivers: D }, { r: { row: "Z" }, d: {}, dt: dt, pk: { campId: "C1" } }, () => "휴무", /휴무/, () => "", (a, b) => String(a).localeCompare(String(b)));
ok(mkCe("2026-12-05") === "AB", "3 칸 입력 창 대체 인원: 퇴사일 전 날에는 나옴 — " + mkCe("2026-12-05"));
ok(mkCe("2026-12-12") === "A", "4 칸 입력 창 대체 인원: 퇴사일 뒤 날에는 빠짐");
END();
