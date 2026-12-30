// (S1071) 기사앱 회원가입: 고르는 칸(면허 종류 · 연식 · 은행명)을 비우면 「입력해 주세요」 → 「골라 주세요」
//  사용: node sbtest/ts1071.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const rd = (f) => fs.readFileSync(path.join(SRCDIR, "src", f), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const cut = (src, head) => { const i = src.indexOf(head); if (i < 0) return ""; const j = src.indexOf("\n  }\n", i); return src.slice(i, j + 4); };
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const I = rd("Index.html"), src = cut(I, "  function checkSignup(f) {");
ok(!!src, "0 checkSignup 찾음");
const tagOf = (sel) => (new RegExp("<select id=\"" + sel.slice(1) + "\"").test(I) ? "SELECT" : "INPUT");
const run = (over) => { const T = []; const el = (sel) => ({ tagName: tagOf(sel), value: "주소", checked: true, classList: { add() {}, remove() {} }, scrollIntoView() {} });
  const f = Object.assign({ loginId: "abc", password: "abcd1234", name: "가나다", qualDate: "2024-01-01", qualNo: "123456789", licenseType: "1종 보통", carName: "포터", carYear: "2020", maxLoad: "1000", bankName: "KB국민은행", accountHolder: "가나다", rrn: "", phone: "", bizNo: "", licenseNo: "" }, over);
  try { new Function("f", "T", "el", "const $ = el, $$ = () => [], toast = (m) => T.push(m), idChecked = 'abc', pwRule = () => true, onlyDigits = (v) => String(v || '').replace(/\\D/g, ''), eulReul = (w) => w + '을(를)';\n $('#suPw2').value; const _pw2 = el; \n" + src.replace("$('#suPw2').value", "f.password") + "\n return checkSignup(f);")(f, T, el); } catch (e) { T.push("THROW " + e.message); }
  return T.join("|"); };
ok(tagOf("#suLicType") === "SELECT" && tagOf("#suYear") === "SELECT" && tagOf("#suBank") === "SELECT" && tagOf("#suCar") === "INPUT", "1 화면의 칸 종류(고르는 칸 셋)");
ok(/면허 종류.*골라 주세요/.test(run({ licenseType: "" })), "2 면허 종류: " + run({ licenseType: "" }));
ok(/연식.*골라 주세요/.test(run({ carYear: "" })), "3 연식: " + run({ carYear: "" }));
ok(/은행명.*골라 주세요/.test(run({ bankName: "" })), "4 은행명: " + run({ bankName: "" }));
ok(/차명.*입력해 주세요/.test(run({ carName: "" })), "5 적는 칸은 그대로 「입력해 주세요」: " + run({ carName: "" }));
ok(/이름.*입력해 주세요/.test(run({ name: "" })), "6 이름도 그대로");
end();
