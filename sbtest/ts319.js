// (S319) 기사앱 지시사항 창 제목: 「출근, 강서1 527B」(내 캠프 출근 + 다른 캠프 추가 배정)를 통째로 읽어 「시흥2 527B」로 나오던 것 → 「시흥2 212AB + 강서1 527B」
//  사용: node sbtest/ts319.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig) => { const a = ix.indexOf(sig); return a < 0 ? "" : ix.slice(a, ix.indexOf("\n", a)); };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const src = ["const ROT_FULL = 'D1,D2,F3';", "let CAMP_ROTS = {};", lineOf("const fullRot = (camp) =>"), lineOf("const brAt = (r, d) =>"), lineOf("const cpAt = (r, d) =>"), lineOf("const SCH_OFFV ="),
  fnSrc("function schParts(v, baseRoute)"), fnSrc("function schParse(v, baseRoute, homeCamp)"), lineOf("const schMemoCut = (v) =>"), lineOf("const schIdsOf = (x) =>"), lineOf("const schCellIds = (v) =>"), lineOf("const schRegId = (v, ids) =>"), lineOf("const schOwn = (v, ids) =>"),
  fnSrc("function instRt(r, d)")].join("\n");
ok(/function instRt\(r, d\)/.test(src), "1 제목 노선 글자를 만드는 함수가 있음");
let instRt = null; try { instRt = new Function(src + "\n return typeof instRt === 'function' ? instRt : null;")(); } catch (e) { instRt = null; }
const R = (v) => ({ camp: "시흥2", baseRoute: "212A,212B", cells: { d: v } });
const t = (v) => (instRt ? instRt(R(v), "d") : "(없음)");
ok(t("출근, 강서1 527B") === "시흥2 212AB + 강서1 527B", "2 두 캠프 칸 → 캠프별로 — " + t("출근, 강서1 527B"));
ok(t("출근") === "시흥2 212AB", "3 출근 → 내 캠프 · 담당 노선 (그대로) — " + t("출근"));
ok(t("강서1 527B") === "강서1 527B", "4 다른 캠프 한 곳 (그대로) — " + t("강서1 527B"));
ok(t("휴무") === "" && t("") === "", "5 휴무 · 빈칸은 노선 글자 없음 (그대로)");
ok(/rt = instRt\(r, due\.d\)/.test(fnSrc("function instBoot()")), "6 지시사항 창이 그 함수를 씀");
END();
