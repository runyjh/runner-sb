// (S1019) 올인원 안내 글 3곳의 「을(를)」 · 「이(가)」 → 받침에 맞는 조사 (배송가이드 핀 번호 다시 매기기 · 모집광고 지역 빼기 · 스케줄 칸 바꾸기 확인)
//  사용: node sbtest/ts1019.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const lines = adm.split("\n");
const L = (key) => (lines.filter((l) => l.indexOf(key) >= 0)[0] || "").replace(/\/\*[^]*?\*\//g, "").trim();
const cutEul = new Function((adm.match(/function cutEul\(w\) \{[^]*?\n  \}/) || [""])[0] + "; return cutEul;")();
const l1 = L("1번으로 하고 뒤 번호를 지금 순서대로"), l2 = L("포스터에서 뺄까요?"), l3 = L("칸에 이미 \"' + now");
ok(l1 && l1.indexOf("을(를)") < 0 && l2 && l2.indexOf("을(를)") < 0 && l3 && l3.indexOf("이(가)") < 0, "1 괄호 조사가 남아 있지 않음");
const hint = (me) => { let out = ""; new Function("rzHint", "cutEul", "me", l1)((t) => { out = t; }, cutEul, me); return out; };
ok(hint({ title: "정문" }).indexOf("정문을 1번으로") === 0, "2 받침 있는 핀 이름: " + hint({ title: "정문" }).slice(0, 14));
ok(hint({ title: "후문 입구" }).indexOf("후문 입구를 1번으로") === 0, "3 받침 없는 핀 이름");
ok(hint({}).indexOf("이 핀을 1번으로") === 0, "4 이름 없는 핀");
const rdel = (i, name) => { let q = ""; const m = l2.match(/confirm\((.*?\?')\)/); new Function("cutEul", "i", "R", "say", "say(" + m[1] + ")")(cutEul, i, { name: name }, (t) => { q = t; }); return q; };
ok(rdel(0, "") === "지역 1을 포스터에서 뺄까요?", "5 지역 번호만: " + rdel(0, ""));
ok(rdel(1, "수원") === "지역 2 · 수원을 포스터에서 뺄까요?" && rdel(1, "안산시") === "지역 2 · 안산시를 포스터에서 뺄까요?", "6 지역 이름: " + rdel(1, "안산시"));
const cell = (now) => { let q = ""; const m = l3.match(/!confirm\((.*?바꿀까요\?')\)/); new Function("cutEul", "d", "now", "v", "say", "say(" + m[1] + ")")(cutEul, { name: "기사0" }, now, "휴무", (t) => { q = t; }); return q; };
ok(cell("202A").indexOf('"202A"가 있습니다.') > 0 && cell("용차").indexOf('"용차"가 있습니다.') > 0 && cell("미입차 201").indexOf('"미입차 201"이 있습니다.') > 0 && cell("병결").indexOf('"병결"이 있습니다.') > 0, "7 스케줄 칸 확인 글: " + cell("202A"));
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
