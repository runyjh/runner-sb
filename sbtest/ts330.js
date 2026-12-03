// (S330) 올인원: 목록 · 창을 못 받아 왔을 때 「불러오는 중…」이 그대로 남던 것 (이슈 관리 · 품앗이 관리 · 역발행 · 입직신고 · 세금계산서 · 노선 변경 창 / 기사 · 배번호 · 정산서 · 일감 · 게시글 창)
//  사용: node sbtest/ts330.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
// 1) loadFail: 「불러오는 중…」 줄만 바꾸고, 받아 둔 목록은 건드리지 않음
const src = fnSrc("function loadFail(sel)");
ok(!!src, "1 loadFail 이 있음");
if (src) {
  const mkEl = (isTbody, text) => { const td = { textContent: text }; return { td, matches: (q) => q === "tbody" && isTbody, querySelector: (q) => (isTbody ? (q === "td.sub[colspan]" && /불러오는|없습니다/.test(text) ? td : null) : (q === ".sub" ? td : null)) }; };
  const run = (el) => { new Function("$", src + "\n loadFail('#x');")(() => el); };
  let e = mkEl(true, "불러오는 중…"); run(e); ok(/불러오지 못했습니다/.test(e.td.textContent), "2 표: 「불러오는 중…」 → 「불러오지 못했습니다」");
  e = mkEl(true, "정산 결과를 불러오는 중…"); run(e); ok(/불러오지 못했습니다/.test(e.td.textContent), "3 표: 「정산 결과를 불러오는 중…」도");
  e = mkEl(true, "등록된 이슈가 없습니다"); run(e); ok(e.td.textContent === "등록된 이슈가 없습니다", "4 받아 둔 목록(빈 목록 안내)은 그대로");
  e = mkEl(false, "불러오는 중…"); run(e); ok(/불러오지 못했습니다/.test(e.td.textContent), "5 창: 「불러오는 중…」 → 「불러오지 못했습니다」");
  let threw = false; try { run(null); } catch (x) { threw = true; } ok(!threw, "6 칸이 없어도 오류 없음");
}
// 2) 목록 다섯 곳 + 노선 변경 창: 서버 거절 · 연결 끊김 둘 다 loadFail
[["adm_issueList", "#isRows"], ["adm_pmList', { from: $", "#paRows"], ["adm_einvList", "#evRows"], ["adm_insRepList", "#irRows"], ["adm_tiList", "#tiRows"], ["adm_rcList", "#rcBody"]].forEach(([fn, sel], i) => {
  const a = ad.indexOf("api('" + fn + (fn.includes("'") ? "" : "'")), seg = ad.slice(a, ad.indexOf(".catch(", a) + 120), n = seg.split("loadFail('" + sel + "')").length - 1;
  ok(a > 0 && n >= 2, (7 + i) + " " + fn + ": 거절 · 끊김 둘 다 「불러오는 중…」을 남기지 않음 (" + n + "곳)");
});
// 3) 창 다섯 곳: 끊겨서 못 받았으면 「불러오는 중…」 창을 닫음
[["adm_getDriver", "#dTitle", "closeDrawer(true)"], ["adm_bibGet", "#bTitle", "closeBib(true)"], ["adm_stlSlip", "#stSlipTitle", "#stSlipModal"], ["adm_pmJob', id", "#paTitle", "#paModal"], ["adm_bdPost", "#bmTitle", "#bmModal"]].forEach(([fn, title, close], i) => {
  const a = Math.max(ad.indexOf("api('" + fn), ad.indexOf("'adm_stlForecastSlip' : '" + fn)), b = ad.indexOf(".catch(", a), seg = ad.slice(b, ad.indexOf("\n", b)); // (S517) 정산서 창은 이달 예상 정산서도 같이 엶
  ok(a > 0 && seg.includes("불러오는 중") && seg.includes(title) && seg.includes(close), (13 + i) + " " + fn.replace("', id", "") + ": 끊기면 창을 닫음");
});
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
