// (S316) 기사스케줄 2주 보기: 다음 주를 미리 받는 사이 칸을 고치면, 미리 받은 옛 자료가 보관되어 다음 주를 눌렀을 때 고친 칸이 옛 값으로 보이던 것
//  사용: node sbtest/ts316.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const a = ad.indexOf("const SCACHE = new Map()"), b = ad.indexOf("// ── 기사스케줄 위 📌", a);
const blk = ad.slice(a, b);
(async () => {
  let rel; const gate = new Promise((r) => { rel = r; });
  const calls = [];
  const env = new Function("api", "setTimeout", "clearTimeout", "ymdLocal", "shiftDays", "monthOf", "SD",
    "let sMode = 'week', sBasis = '', sMonth = '';\n" + blk + "\n return { SCACHE, SCFLY, scPrefetch, scPatch, scPut };");
  const sh = (d, n) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const ymd = (t) => t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  const E = env((fn, st) => { calls.push(st); const old = calls.length === 1; /* 첫 요청만 고치기 전에 떠남 → 옛 값 */ return gate.then(() => ({ ok: true, start: st, dates: [st, "2026-12-08"], cells: { D1: { "2026-12-08": old ? "출근" : "휴무" } }, notes: [] })); },
    (f) => { f(); return 1; }, () => {}, ymd, sh, (d) => d.slice(0, 7), { start: "2026-11-29" });
  E.scPrefetch();
  await new Promise((r) => setImmediate(r));
  ok(calls.length >= 1 && E.SCFLY.size === 1, "1 다음 주를 미리 받기 시작함");
  E.scPatch("D1", "2026-12-08", "휴무"); // 받는 사이 칸을 고침
  ok(E.SCFLY.size === 0, "2 칸을 고치면 받는 중인 미리 받기를 기다리지 않게 함 (다음 주를 누르면 새로 받음)");
  rel(); await new Promise((r) => setTimeout(r, 20));
  const hit = Array.from(E.SCACHE.values()).filter((x) => x.r.cells.D1 && x.r.cells.D1["2026-12-08"] === "출근");
  ok(hit.length === 0, "3 받는 사이 고친 칸의 옛 값(출근)이 보관되지 않음");
  ok(/try \{ scPatch\(c\.row, c\.date, c\.value\); \}/.test(ad.slice(ad.indexOf("function isApplyCells(cells)"), ad.indexOf("function isApplyCells(cells)") + 900)), "4 칸 입력 창 · 이슈 · 품앗이로 바뀐 칸도 보관 자료에 반영");
  END();
})().catch((e) => { console.log("문제 실행 오류 " + e.message); process.exit(1); });
