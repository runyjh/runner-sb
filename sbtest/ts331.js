// (S331) 올인원 사유 묻는 창 제목: 「D1를 뺐어요」 처럼 조사가 늘 「를」 이던 것 → 끝 글자를 읽는 소리에 맞춤 (D1을 · D2를 · 529B를)
//  사용: node sbtest/ts331.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const src = fnSrc("function cutEul(w)");
ok(!!src, "1 cutEul 이 있음");
ok(!/\+ '를 뺐어요'/.test(ad) && /cutEul\(x\.cut \|\| ''\) \+ ' 뺐어요'/.test(ad), "2 창 제목이 cutEul 을 씀 (예전: 늘 「를」)");
if (src) {
  const f = new Function(src + "\n return cutEul;")();
  [["D1", "D1을"], ["D2", "D2를"], ["F3", "F3을"], ["D1,D2", "D1,D2를"], ["529B", "529B를"], ["400A", "400A를"], ["529B (F3)", "529B (F3)을"], ["400A(D1),400B", "400A(D1),400B를"], ["400A (D2)", "400A (D2)를"], ["212L", "212L을"], ["야간", "야간을"], ["전체", "전체를"], ["", "를"]]
    .forEach(([a, b], i) => ok(f(a) === b, (3 + i) + " 「" + a + "」 → " + f(a)));
}
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
