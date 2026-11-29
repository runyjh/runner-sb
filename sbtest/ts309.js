// (S309) 올인원 글자: 「그 날짜으로 이동」 · 품앗이 대행 등록 창의 「신청」 · 품앗이 관리의 「센터」
//  사용: node sbtest/ts309.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
ok(!/그 날짜' \+ \(x\.row \? ' · 그 기사 칸' : ''\) \+ '으로 이동/.test(ad) && /\(x\.row \? ' · 그 기사 칸으' : ''\) \+ '로 이동/.test(ad), "1 「그 날짜로 이동」 / 「그 날짜 · 그 기사 칸으로 이동」");
ok(!/M\.extOn \? '지원' : '신청'/.test(ad), "2 대행 등록 창: 내부용에서도 「지원」 (S271 기준)");
ok(!/센터/.test(ad.replace(/<!--[\s\S]*?-->/g, "").split("\n").filter((x) => !/^\s*(\/\/|\*|\/\*)/.test(x)).map((x) => x.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "")).join("\n")), "3 올인원 화면 글자에 「센터」 없음 (캠프)");
ok(/<th>캠프 · 라우트<\/th>/.test(ad) && /mid: \['캠프 · 라우트'\]/.test(ad), "4 품앗이 관리 표 제목과 휴대폰 표 설정이 같은 이름");
ok(!/paAh'\)\.textContent = ext \? '지원' : '신청'/.test(ad) && /\$\('#paAh'\)\.textContent = '지원';/.test(ad), "5 품앗이 관리 표 제목: 내부용에서도 「지원」");
END();
