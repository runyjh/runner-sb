// (S1070) 올인원 기사 일괄 바꾸기 확인 창 「"백업"(으)로 바꿀까요?」 · 노선 일괄 상태 알림 「정지(으)로 바꿨습니다」 → 받침에 맞는 조사
//  사용: node sbtest/ts1070.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const rd = (f) => fs.readFileSync(path.join(SRCDIR, "src", f), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const cut = (src, head) => { const i = src.indexOf(head); if (i < 0) return ""; const j = src.indexOf("\n  }\n", i); return src.slice(i, j + 4); };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const A = rd("Admin.html"), m = A.match(/\n  function roJosa\(w\) \{[^\n]*\}/);
ok(!!m, "0 roJosa 있음");
const ro = m ? new Function(m[0].replace(/\/\*[\s\S]*?\*\//g, "") + "\n return roJosa;")() : () => "";
ok(ro("백업") === "으로" && ro("승인") === "으로" && ro("퇴사") === "로" && ro("정지") === "로" && ro("재직") === "으로" && ro("사용") === "으로", "1 받침 있으면 으로 · 없으면 로");
ok(ro("고정일") === "로" && ro("팀장") === "으로", "2 ㄹ 받침은 로");
ok(ro("A") === "(으)로" && ro("") === "(으)로" && ro("1톤)") === "(으)로", "3 한글로 안 끝나면 예전 그대로");
ok(A.indexOf("'\"(으)로 바꿀까요?") < 0 && /cutEul\(BK_LABEL\[k\]\) \+ ' "' \+ txt \+ '"' \+ roJosa\(txt\) \+ ' 바꿀까요\?/.test(A), "4 일괄 바꾸기 확인 창이 조사 도우미를 씀");
ok(/개 노선을 ' \+ st \+ roJosa\(st\) \+ ' 바꿨습니다\.'/.test(A), "5 노선 일괄 상태 알림도");
end();
