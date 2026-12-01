// (S373) 글자(올인원): 복사 안내 「목록를 복사했습니다 · 3건 공유 글를 복사했습니다」 → 받침에 맞게 · 세금계산서 목록 「불러오는 중…」 줄의 칸 수(12)가 표(13칸)와 다르던 것
//  사용: node sbtest/ts373.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const lineOf = (key) => { const a = ad.indexOf(key); if (a < 0) return ""; return ad.slice(ad.lastIndexOf("\n", a) + 1, ad.indexOf("\n", a)); };
const done = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const toasts = [];
const l = lineOf("const done = () => toast(");
try { new Function("toast", "label", fnSrc(ad, "function cutEul(w)") + "\n" + l.trim() + "\n done();").apply(null, [(m) => toasts.push(m), "목록"]); new Function("toast", "label", fnSrc(ad, "function cutEul(w)") + "\n" + l.trim() + "\n done();").apply(null, [(m) => toasts.push(m), "3건 공유 글"]); new Function("toast", "label", fnSrc(ad, "function cutEul(w)") + "\n" + l.trim() + "\n done();").apply(null, [(m) => toasts.push(m), "아이디"]); } catch (e) { ok(false, "실행 오류 " + e.message); }
ok(toasts[0] === "목록을 복사했습니다." && toasts[1] === "3건 공유 글을 복사했습니다." && toasts[2] === "아이디를 복사했습니다.", "복사 안내 조사 — " + toasts.join(" / "));
const th = ad.slice(ad.lastIndexOf("<thead>", ad.indexOf('id="tiRows"')), ad.indexOf('id="tiRows"')).match(/<th[ >]/g).length;
const m = /\$\('#tiRows'\)\.innerHTML = '<tr><td colspan="(\d+)" class="sub">불러오는 중/.exec(ad);
ok(m && +m[1] === th, "세금계산서 「불러오는 중…」 줄 칸 수 = 표 칸 수 (" + (m && m[1]) + " / " + th + ")");
done();
