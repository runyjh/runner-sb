// (S1023) 올인원 휴대폰: 점검 창(#sChkBox · 화면을 다 덮음)이 [뒤로]로 안 닫히고 뒤 화면만 옮겨지던 것 → [뒤로]가 그 창을 먼저 닫음
//  사용: node sbtest/ts1023.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const adm = fs.readFileSync(path.join(SRCDIR, "src", "Admin.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const lines = adm.split("\n");
const L = (key) => (lines.filter((l) => l.indexOf(key) >= 0)[0] || "").replace(/\/\*[^]*?\*\//g, "").trim();
const mk = (mob, chkHidden, modals) => {
  const el = (id, hidden) => ({ id: id, classList: { contains: (c) => (c === "hidden" ? hidden : false) } });
  const chk = el("sChkBox", chkHidden), rt = el("rtDet", true);
  const document = { documentElement: { classList: { contains: (c) => c === "m" && mob } } };
  const $ = (q) => (q === "#sChkBox" ? chk : q === "#rtDet" ? rt : null), $$ = () => modals.map((m) => el(m[0], m[1]));
  const src = [L("const rtDetUp = "), L("const chkUp = "), L("const openModals = ")].join("\n");
  try { return new Function("$", "$$", "document", src + "\nreturn openModals();")($, $$, document).map((x) => x.id); } catch (e) { return ["ERR " + e.message]; }
};
ok(mk(true, false, []).join() === "sChkBox", "1 휴대폰에서 열린 점검 창은 [뒤로]가 닫을 창: " + mk(true, false, []).join());
ok(mk(true, true, []).length === 0, "2 닫힌 점검 창은 세지 않음");
ok(mk(false, false, []).length === 0, "3 PC 에서는 예전 그대로(옆에 뜨는 창)");
ok(mk(true, false, [["ceModal", false]]).join() === "sChkBox,ceModal", "4 그 위에 뜬 창이 먼저 닫힘(맨 뒤): " + mk(true, false, [["ceModal", false]]).join());
const pop = L("if (btn) btn.click(); else m.classList.add('hidden');");
ok(/m\.id === 'sChkBox'\) chkClose\(\);\s*else if \(btn\) btn\.click\(\); else m\.classList\.add\('hidden'\);/.test(pop), "5 [뒤로]는 점검 창을 chkClose 로 닫음(어두운 막까지): " + pop.slice(0, 90));
ok(/function chkClose\(\) \{[^\n]*\$\('#sChkBk'\)\.classList\.add\('hidden'\)/.test(adm), "6 chkClose 가 막도 함께 숨김");
ok(adm.indexOf("mo.observe($('#sChkBox'), { attributes: true, attributeFilter: ['class'] });") > 0, "7 점검 창이 열리고 닫힐 때 [뒤로] 준비를 맞춤");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
