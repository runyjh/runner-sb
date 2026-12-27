// (S1024) 올인원 PC 2주 표 머리 「확정 스케줄 · 변경 불가 / 예상 스케줄 · 변동 있음」이 주를 옮겨도 그대로이던 것 → 그 주가 이번 주 토요일 뒤인지로 (휴대폰 달력 · 기사앱과 같은 기준)
//  사용: node sbtest/ts1024.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const lines = adm.split("\n");
const L = (key) => (lines.filter((l) => l.indexOf(key) >= 0)[0] || "").replace(/\/\*[^]*?\*\//g, "").trim();
const ymdLocal = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const week = (sun) => { const o = []; const p = sun.split("-"); for (let i = 0; i < 14; i++) o.push(ymdLocal(new Date(+p[0], +p[1] - 1, +p[2] + i))); return o; };
const headLine = L("class=\"wk-b wk2\">");
const head = (sun, today) => {
  try {
    const lbl = new Function("ymdLocal", L("const schWkLbl = ") + "\nreturn typeof schWkLbl === 'function' ? schWkLbl : null;")(ymdLocal);
    const m = headLine.match(/: ('<th colspan="7" class="wk-a">[^]*?<\/th>')\) \+/);
    return new Function("schWkLbl", "dates", "SD", "return " + m[1])(lbl, week(sun), { today: today }).replace(/<[^>]+>/g, "|");
  } catch (e) { return "ERR " + e.message; }
};
const FIX = "확정 스케줄 · 변경 불가", EST = "예상 스케줄 · 변동 있음", T = "2026-12-28"; // 월요일 · 이번 주 = 12-27(일) ~ 01-02(토)
ok(head("2026-12-27", T) === "|" + FIX + "||" + EST + "|", "1 이번 주 보기는 예전 그대로: " + head("2026-12-27", T));
ok(head("2027-01-03", T) === "|" + EST + "||" + EST + "|", "2 [다음주]: 두 주 모두 예상: " + head("2027-01-03", T));
ok(head("2027-01-10", T) === "|" + EST + "||" + EST + "|", "3 [다음주] 두 번");
ok(head("2026-12-20", T) === "|" + FIX + "||" + FIX + "|", "4 [이전주]: 지난주 · 이번 주 모두 확정: " + head("2026-12-20", T));
ok(head("2026-12-13", T) === "|" + FIX + "||" + FIX + "|", "5 [이전주] 두 번");
ok(head("2026-12-27", "2027-01-02") === "|" + FIX + "||" + EST + "|" && head("2026-12-27", "2027-01-03") === "|" + FIX + "||" + FIX + "|", "6 토요일 · 다음 일요일 경계");
ok(/d > sat \? 'est">예상 · 변동 있음' : 'fix">확정'/.test(adm), "7 휴대폰 달력의 기준(이번 주 토요일 뒤 = 예상)은 그대로");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
