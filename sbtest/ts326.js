// (S326) 올인원 이슈 관리: 노선마다 뺀 회전이 다른 물량조율 이슈(400A(D1),400B)에 사유만 넣어 저장해도 뺀 물량이 「400AB」 로 바뀌어 칸이 미입차가 되던 것
//  사용: node sbtest/ts326.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ad = fs.readFileSync(path.join(process.argv[2], "src", "Admin.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ad.indexOf(sig); if (a < 0) return ""; let d = 0, b = ad.indexOf("{", a + sig.length - 1); for (; b < ad.length; b++) { if (ad[b] === "{") d++; else if (ad[b] === "}") { d--; if (!d) break; } } return ad.slice(a, b + 1); };
const line = (sig) => { const a = ad.indexOf(sig); return a < 0 ? "" : ad.slice(a, ad.indexOf("\n", a)); };
const between = (a, b) => { const i = ad.indexOf(a); if (i < 0) return ""; const j = ad.indexOf(b, i); return j < 0 ? "" : ad.slice(i, j); };
const BASE = [line("const IS_ROTS = "), fnSrc("function isExpand(csv)"), line("const isNormRot = "), fnSrc("function isUnits(text, defRots)"), fnSrc("function groupRoutes(t)")].join("\n");
const mk = (x) => {
  const ISM = { res: "물량조율", cut: [], cutU: [], cutRaw: "", kind: "", sub: "" };
  const parse = between("      ISM.cut = []; ISM.cutU = [];", "      ISM.kind = x ?");
  const f = new Function("ISM", "x", "isDrvOf", "isCampRots", "IS", BASE + "\n" + fnSrc("function isCutStr()") + "\n" + fnSrc("function isLeftAfterCut(base, rots)") + "\n" + parse + "\n return { cut: isCutStr(), left: (b, r) => isLeftAfterCut(b, r), ISM: ISM };");
  return f(ISM, x, () => ({ campId: "C1" }), () => ["D1", "D2"], {}); // (S714) IS.eod 를 보는 줄이 사이에 들어옴
};
const sq = (t) => String(t || "").replace(/\s+/g, "");
let r = mk({ driverId: "A", cut: "400A(D1),400B" });
ok(sq(r.cut) === "400A(D1),400B", "1 노선마다 뺀 회전이 다른 기록은 그대로 보냄 (예전: 400AB) → " + r.cut);
ok(r.left("400AB", ["D1", "D2"]) === "400A (D2)", "2 미리보기 칸도 그대로 「400A (D2)」 (예전: 미입차) → " + r.left("400AB", ["D1", "D2"]));
r = mk({ driverId: "A", cut: "401B" }); ok(r.cut === "401B" && !r.ISM.cutRaw && r.ISM.cutU.join() === "401B", "3 노선 통째로 뺀 기록은 단추 그대로");
r = mk({ driverId: "A", cut: "529AB (D2)" }); ok(r.cut === "529AB (D2)" && !r.ISM.cutRaw && r.ISM.cut.join() === "D2", "4 노선 + 회전 기록은 단추 그대로 → " + r.cut);
r = mk({ driverId: "A", cut: "D2" }); ok(r.cut === "D2" && !r.ISM.cutRaw, "5 회전만 뺀 기록은 단추 그대로");
ok(/ISM\.cutRaw = ''; \/\/ \(S326\) 다시 고름/.test(ad), "6 뺀 물량 단추를 누르면 기록 그대로 두기를 풂");
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
