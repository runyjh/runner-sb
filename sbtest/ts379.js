// (S379) 올인원 노선관리 › 전체 단가표 「보이는 줄에 적용」: 수수료 % 로 자동 계산되는 고정단가 줄(S376)까지 「N줄을 바꿨습니다」라고 하던 것
//  (그 줄은 화면에 그대로 보이고, 저장해도 서버가 수수료로 다시 계산해 덮음 → 바꿨다는 안내 · 「대상 N줄」 · 「N줄 바뀜」이 틀림)
//  + 자동 칸 안내 글의 「원청 × 35.900000000000006%」 같은 소수 깨짐
//  사용: node sbtest/ts379.js <runner-allinone 폴더>
const L = require("./_spinlib.js"), ad = L.load(process.argv[2]);
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const a = ad.indexOf("if (e.target.id === 'xpBgo') {"), blk = L.fnSrc(ad.slice(a), "if (e.target.id === 'xpBgo') ");
const run = (rows, k, val, only) => {
  const adirty = {}, toasts = []; let painted = 0;
  const els = { "#xpBk": { value: k }, "#xpBv": { value: val }, "#xpBe": { checked: !!only } };
  const f = new Function("e", "$", "xpList", "xpCur", "xpOrig", "adirty", "PLABEL", "won", "moneyRaw", "toast", "xpRenderRows", "confirm", "(function () { " + blk + " })();");
  const cur = (r, kk) => (adirty[r.ak] && kk in adirty[r.ak] ? adirty[r.ak][kk] : String((r.n.price && r.n.price[kk]) || ""));
  f({ target: { id: "xpBgo" } }, (s) => els[s], () => rows, cur, (r, kk) => String((r.n.price && r.n.price[kk]) || ""), adirty, { p1: "원청단가", p2: "고정단가", p3: "백업단가" }, (x) => String(x), (x) => String(x).replace(/[^\d]/g, ""), (m) => toasts.push(m), () => { painted++; }, () => true);
  return { adirty, toasts, painted };
};
const rows = [{ ak: "c§a", n: { price: { p1: "1000", p2: "920", fee: "8" } } }, { ak: "c§b", n: { price: { p1: "1000", p2: "" } } }, { ak: "c§c", n: { price: null } }];
let r = run(rows, "p2", "900");
ok(!r.adirty["c§a"] && r.adirty["c§b"] && r.adirty["c§b"].p2 === "900" && r.adirty["c§c"], "고정단가 일괄 적용: 수수료 자동 줄은 건너뛰고 나머지만 바뀜 — " + JSON.stringify(r.adirty));
ok(/^2줄의 고정단가/.test(r.toasts[0] || "") && /자동인 1줄은 그대로/.test(r.toasts[0] || ""), "안내가 실제로 바뀐 줄 수(2) + 건너뛴 자동 줄(1)을 말함 — " + r.toasts[0]);
r = run(rows, "p3", "700");
ok(Object.keys(r.adirty).length === 3 && /^3줄의 백업단가/.test(r.toasts[0] || "") && !/자동/.test(r.toasts[0] || ""), "다른 단가(백업단가)는 예전처럼 모든 줄 — " + r.toasts[0]);
r = run([rows[0]], "p2", "900");
ok(!Object.keys(r.adirty).length && /수수료 % 로 자동/.test(r.toasts[0] || "") && !/바꿨습니다/.test(r.toasts[0] || ""), "자동 줄뿐이면 바꿨다고 하지 않고 까닭을 알려 줌 — " + r.toasts[0]);
// 「대상 N줄」도 같은 줄 수
{
  const src = L.fnSrc(ad, "function xpBn(");
  const el = { textContent: "" }, els = { "#xpBn": el, "#xpBk": { value: "p2" }, "#xpBe": { checked: false } };
  new Function("$", "xpList", "xpCur", src + "; xpBn();")((s) => els[s], () => rows, () => "");
  ok(el.textContent === "대상 2줄", "「대상 N줄」도 자동 줄을 뺀 수 — " + el.textContent);
}
// 자동 칸 안내 글의 % (100 − 수수료): 소수가 깨지지 않게
{
  const m = ad.match(/\(원청 × ' \+ ([^']+?) \+ '% · 내림\)/g) || [];
  const bads = [];
  m.forEach((x) => { const ex = x.replace(/^\(원청 × ' \+ /, "").replace(/ \+ '% · 내림\)$/, ""); for (let i = 0; i < 1000; i++) { const v = String(new Function("fe", "return " + ex)(String(i / 10))); if (v.length > 4) { bads.push(i / 10 + "→" + v); break; } } });
  ok(m.length === 2 && !bads.length, "자동 칸 안내 글 2곳의 % 가 0~99.9 모두 소수 한 자리 안 — " + (bads[0] || "깨짐 없음"));
}
console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
