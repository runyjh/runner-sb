// (S1053) 자금배분 「남는 돈 = 유보금」 줄: 통장 이름이 「…통장」으로 끝나면 「유보금 통장 통장으로」
//  사용: node sbtest/ts1053.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const m = /esc\(\(rest\.bank \|\| '잉여금'\)[^+]*\) \+ ' 통장으로'/.exec(adm);
ok(!!m, "0 줄을 찾음");
const f = m ? new Function("rest", "esc", "return " + m[0]) : () => "", say = (bank) => f({ bank: bank }, (x) => x);
ok(say("유보금 통장") === "유보금 통장으로", "1 유보금 통장 → " + say("유보금 통장"));
ok(say("러너 유보금 통장") === "유보금 통장으로", "2 러너 유보금 통장 → " + say("러너 유보금 통장"));
ok(say("잉여금통장") === "잉여금 통장으로", "3 붙여 쓴 이름 → " + say("잉여금통장"));
ok(say("") === "잉여금 통장으로", "4 통장이 안 정해졌으면 예전 그대로: " + say(""));
ok(say("러너 잉여금") === "잉여금 통장으로" && say("카카오 모임") === "카카오 모임 통장으로", "5 「통장」으로 안 끝나는 이름은 예전 그대로");
const gs = fs.readFileSync(path.join(SRCDIR, "src", "Settle.gs"), "utf8"), def = /STL_BANK_DEFAULT\s*=\s*\[[^]*?\];/.exec(gs);
ok(def && /통장'/.test(def[0]), "6 기본 통장 이름은 「…통장」으로 끝남(그래서 늘 겹쳤음)");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
