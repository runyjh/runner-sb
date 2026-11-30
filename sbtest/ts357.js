// (S357) 올인원: 못 받아 왔을 때 빙글빙글이 그대로 남던 두 곳 (노선관리 「기사 노선 정보」 · 수행률 「허위배송」 탭)
//  사용: node sbtest/ts357.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };

const ad = rd("Admin.html");
let s = fnSrc(ad, "function rnLoad(campId)"); const c = s.slice(s.lastIndexOf(".catch("));
ok(/불러오지 못했습니다/.test(c) && /seq === RN\.seq/.test(c), "1 기사 노선 정보: 끊겼을 때 안내 (늦게 온 실패는 버림)");
s = fnSrc(ad, "function loadFk(force)"); ok(s.split("fkFail()").length === 3, "2 허위배송 목록: 거절 · 끊김 둘 다");
const ff = fnSrc(ad, "function fkFail()"), fr = fnSrc(ad, "function fkRender(box)");
ok(!!ff && !!fr, "3 fkFail · fkRender 가 있음");
if (ff && fr) {
  let renders = 0, loads = 0; const html = [];
  const env = new Function("FK", "RP", "rpViewOn", "rpRender", "loadFk", ff + "\n" + fr.replace(/const wks[\s\S]*$/, "box.painted = 1; }") + "\n return { fkFail, fkRender };");
  const FK = { loaded: false }, box = { insertAdjacentHTML: (p, h) => html.push(h) };
  const E = env(FK, { tab: "fk" }, () => true, () => { renders++; E.fkRender(box); }, () => { loads++; });
  E.fkRender(box); ok(loads === 1 && /spin/.test(html[0]), "4 처음: 빙글빙글 + 받기 시작");
  E.fkFail(); ok(renders === 1 && /불러오지 못했습니다/.test(html[1]) && loads === 1, "5 실패: 안내 글 (다시 받기를 되풀이하지 않음)");
  E.fkRender(box); ok(loads === 2, "6 탭을 다시 누르면 다시 받음");
  FK.loaded = true; const r0 = renders; E.fkFail(); ok(renders === r0, "7 이미 받은 목록이 있으면 그대로 둠");
}
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
