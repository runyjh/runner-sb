// (S317) 기사스케줄: 비고 줄을 고친 뒤 다른 주로 가면(겹치는 날짜) 새 자료가 올 때까지 옛 글이 보이던 것
//  사용: node sbtest/ts317.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const a = ad.indexOf("const SCACHE = new Map()"), b = ad.indexOf("let scPreT = 0;", a);
const E = new Function("ymdLocal", "monthOf", "let sMode = 'week', sBasis = '', sMonth = '';\n" + ad.slice(a, b) + "\n return { SCACHE, scPatch, scPut };")(() => "2026-12-01", (d) => d.slice(0, 7));
// 서버가 준 모양 그대로: 비고 줄의 글은 notes 에만 있음 (화면에 그릴 때 SD.cells[n.id] = n.cells 로 덮음)
E.scPut("w|2026-12-06", { start: "2026-12-06", dates: ["2026-12-08", "2026-12-09"], cells: { D1: { "2026-12-08": "출근" } }, notes: [{ id: "N1", cells: { "2026-12-08": "옛 글", "2026-12-09": "그대로" } }] });
E.scPatch("N1", "2026-12-08", "새 글");
const r = E.SCACHE.get("w|2026-12-06").r;
ok(r.notes[0].cells["2026-12-08"] === "새 글", "1 보관해 둔 다른 주의 비고 줄에도 고친 글이 들어감 — " + r.notes[0].cells["2026-12-08"]);
ok(r.notes[0].cells["2026-12-09"] === "그대로", "2 다른 날 글은 그대로");
E.scPatch("N1", "2026-12-09", "");
ok(!("2026-12-09" in r.notes[0].cells), "3 비운 글은 지워짐");
E.scPatch("D1", "2026-12-08", "휴무");
ok(r.cells.D1["2026-12-08"] === "휴무", "4 기사 칸은 예전처럼 반영");
E.scPatch("N1", "2026-12-20", "밖");
ok(!("2026-12-20" in r.notes[0].cells), "5 그 주에 없는 날짜는 건드리지 않음");
END();
