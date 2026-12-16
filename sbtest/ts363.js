// (S363) 올인원: 못 받아 왔을 때 「모으는 중…」 · 빙글빙글 · 빈 칸으로 남던 네 곳 (계산서 연간 · 산재/고용 연간 · 수행률 「메일 자동 수집」 탭 · 정산 통장 내역)
//  사용: node sbtest/ts363.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(process.argv[2], "src", f), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (ix, sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const ad = rd("Admin.html");
// 1 연간 보기 두 곳: 흐름을 흉내 냄
for (const [nm, sig, V, sel] of [["계산서 연간", "function loadEinvYear(year, from)", "EY", "#eyRows"], ["산재/고용 연간", "function loadInsYear(year, from)", "IY", "#iyRows"]]) {
  const src = fnSrc(ad, sig), yf = fnSrc(ad, "function yrFail(sel, has)") + "\n" + fnSrc(ad, "function yrFromBack(S, sel)"); // (S367) 뒤에 생긴 도우미도 함께
  const run = async (mode) => {
    const els = {}; const $ = (s) => els[s] || (els[s] = { innerHTML: "" }); const toasts = [];
    const api = () => mode === "cut" ? Promise.reject(new Error("net")) : Promise.resolve({ ok: false, msg: "거절" }); api.apply = (t, a) => api();
    const S = { seq: 0, info: null, year: "", keep: new Set() };
    try { new Function("$", "api", V, "toast", "esc", "dMon", "renderEinvYear", "renderInsYear", "irNm", yf + "\n" + src + "\n" + sig.match(/function (\w+)/)[1] + "();")($, api, S, (m) => toasts.push(m), String, String, () => {}, () => {}, String); } catch (e) { return "ERR " + e.message; }
    await new Promise((r) => setTimeout(r, 20)); return $(sel).innerHTML;
  };
  (async () => {
    const a = await run("cut"), b = await run("no");
    ok(/불러오지 못했습니다/.test(a) && !/모으는 중/.test(a), nm + ": 끊겼을 때 안내");
    ok(/불러오지 못했습니다/.test(b) && !/모으는 중/.test(b), nm + ": 서버가 거절했을 때 안내");
  })();
}
// 2 메일 자동 수집 탭
{
  const lf = fnSrc(ad, "function loadMail(force)"), mf = fnSrc(ad, "function mlFail()"), mr = fnSrc(ad, "function mailRender(box)");
  ok(!!mf && lf.split("mlFail()").length === 3, "메일 수집: 거절 · 끊김 둘 다 mlFail");
  if (mf && mr) {
    let loads = 0, renders = 0; const html = []; const ML = { d: null }, box = { insertAdjacentHTML: (p, h) => html.push(h) };
    const E = new Function("ML", "RP", "rpViewOn", "mlRepaint", "loadMail", /* (S725) 설정 화면으로 옮겨 rpRender 대신 mlRepaint */ mf + "\n" + mr.replace(/const kc = [\s\S]*$/, "box.painted = 1; }") + "\nreturn { mlFail, mailRender };")(ML, { tab: "mail" }, () => true, () => { renders++; E.mailRender(box); }, () => { loads++; });
    E.mailRender(box); ok(loads === 1 && /spin/.test(html[0]), "메일 수집: 처음엔 빙글빙글 + 받기");
    E.mlFail(); ok(renders === 1 && /불러오지 못했습니다/.test(html[1]) && loads === 1, "메일 수집: 실패하면 안내 글");
    E.mailRender(box); ok(loads === 2, "메일 수집: 탭을 다시 누르면 다시 받음");
    ML.d = {}; const r0 = renders; E.mlFail(); ok(renders === r0, "메일 수집: 받아 둔 것이 있으면 그대로");
  }
}
// 3 통장 내역
{
  const a = ad.indexOf("api('adm_bankList', m)"), line = ad.slice(a, ad.indexOf("\n", a));
  ok(!/el\.innerHTML = ''/.test(line) && line.split("BK_FAIL").length === 3 && /ps === STX\.paneSeq\) el\.innerHTML = BK_FAIL/.test(line), "통장 내역: 거절 · 끊김 둘 다 안내 (다른 탭으로 간 뒤 온 실패는 버림)");
  ok(/const BK_FAIL = '[^']*불러오지 못했습니다/.test(ad), "통장 내역: 안내 글");
}
setTimeout(() => { console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0); }, 200);
