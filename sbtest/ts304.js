// (S304) 빈칸 자동 채우기가 품앗이로 맡긴 날 빈칸에도 「출근」을 넣던 것 (서버가 막아 되돌아옴 · 안내 숫자도 틀림)
//  사용: node sbtest/ts304.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const END = () => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); };
const lineOf = (sig, src) => { src = src || ad; const a = src.indexOf(sig); return a < 0 ? "" : src.slice(a, src.indexOf("\n", a)); };
const fnSrc = (sig, src) => { src = src || ad; const a = src.indexOf(sig); if (a < 0) return ""; let d = 0, b = src.indexOf("{", a + sig.length - 1); for (; b < src.length; b++) { if (src[b] === "{") d++; else if (src[b] === "}") { d--; if (!d) break; } } return src.slice(a, b + 1); };
const f = fnSrc("srows.concat(sHidRows).filter((r) => r.kind === 'd' && !r.d.ex && !r.staff && r.d.status === '승인'");
const f2 = ad.slice(ad.indexOf("if (dt < ymdLocal(new Date()) || sget(r.row, dt) || drvGone(r.d, dt)) return;"), ad.indexOf("if (off.includes(dow)) list.push"));
ok(/if \(pmMark\(r\.row, dt\)\) return;/.test(f2), "1 품앗이 표시가 있는 날(맡긴 날 포함)은 채우지 않음");
ok(/pmTipList\(r, dt\)\.some\(\(t\) => t\.to === r\.d\.name/.test(ad), "2 품앗이 받은 날 건너뛰기(S118 #8)는 그대로");
ok(/!pmMark\(x\.row, SD\.dates\[b\]\)/.test(ad), "3 여러 칸 입력 창과 같은 기준");
END();
