// (S364) 올인원 세금계산서 찾기: 「-」가 든 상호 · 품목 · 아이디를 적은 그대로 찾으면 0건이던 것
//  사용: node sbtest/ts364.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const m = ad.match(/\n\s*const tiHay = [^\n]*/), src = (m ? m[0] : "") + "\n" + fnSrc(ad, "function tiFiltered()");
const TX = { app: "", list: [
  { id: "TI-2026-11-003", date: "2026-11-30", nts: "", appOn: false, sup: { name: "가나-물류", ceo: "홍", no: "123-45-67890" }, loginIds: ["a-1"], items: [{ name: "11월 배송 수수료" }] },
  { id: "TI-2026-11-004", date: "2026-11-30", nts: "", appOn: false, sup: { name: "다라운수", ceo: "김", no: "222-33-44444" }, loginIds: [], items: [{ name: "용차-정산" }] } ] };
const find = (q) => { const v = { "#tiFMonth": "", "#tiFNts": "", "#tiFSup": "", "#tiQ": q }; return new Function("$", "TX", src + "\nreturn tiFiltered();")((s) => ({ value: v[s] }), TX).map((t) => t.id.slice(-3)).join(","); };
ok(find("가나-물류") === "003", "상호의 「-」 그대로");
ok(find("a-1") === "003", "아이디의 「-」 그대로");
ok(find("용차-정산") === "004", "품목의 「-」 그대로");
ok(find("TI-2026-11-004") === "004", "번호 그대로");
ok(find("1234567890") === "003" && find("123-45-67890") === "003" && find("123-45") === "003", "사업자번호는 「-」가 있든 없든 (예전대로)");
ok(find("") === "003,004" && find("없는말") === "", "빈 말 · 없는 말");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
