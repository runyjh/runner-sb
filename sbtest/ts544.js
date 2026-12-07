// (S544) 기사앱 배번호 안내: 이미 본 안내(또는 제출 완료 · 미리 보기)인데도 다른 안내 창이 떠 있는 동안 2.5초마다 서버에 다시 묻던 것
//  사용: node sbtest/ts544.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
const src = fnSrc("function bibBoot(open) {");
ok(!!src, "1 배번호 안내를 받는 함수가 있음");
const tick = () => new Promise((r) => setTimeout(r, 5));
function world(o) {
  const B = { calls: 0, timers: [], opened: 0, seen: o.seen, popup: !!o.popup };
  const el = (hid) => ({ classList: { contains: () => hid } });
  const $ = (q) => (q === "#ntPop" ? el(!B.popup) : el(true));
  B.fn = new Function("$", "api", "store", "TOKEN", "BIBA", "bibPaint", "bibOpen", "lsGet", "lsSet", "BIB_SEEN", "PVT", "pwOn", "setTimeout",
    "function bibProgPaint() {} /* (S629) 마이페이지 진행현황은 이 시험과 무관 */ " + src + "; return bibBoot;")($, () => { B.calls++; return Promise.resolve({ ok: true, items: o.items, labels: [] }); }, { get: () => "tok" }, "T", { items: [], labels: [] }, () => {}, () => { B.opened++; },
    () => B.seen, (k, v) => { B.seen = v; }, "rn_bib_seen", !!o.pvt, () => false, (f, ms) => { B.timers.push({ f, ms }); });
  return B;
}
(async () => {
  if (src) {
    const it = { id: "B1", step: "print", at: "2026-12-01 10:00" }, k = "B1|print|2026-12-01 10:00";
    let B = world({ items: [it], seen: k, popup: true }); B.fn(); await tick();
    ok(B.timers.length === 0 && B.opened === 0 && B.calls === 1, "2 이미 본 안내 + 다른 창이 떠 있음: 다시 묻지 않음 (예전: 2.5초마다) — 다시 묻기 예약 " + B.timers.length);
    B = world({ items: [Object.assign({ sent: true }, it)], seen: "", popup: true }); B.fn(); await tick();
    ok(B.timers.length === 0 && B.opened === 0, "3 제출 완료된 안내 + 다른 창: 다시 묻지 않음");
    B = world({ items: [it], seen: "", popup: true, pvt: true }); B.fn(); await tick();
    ok(B.timers.length === 0 && B.opened === 0, "4 미리 보기: 다시 묻지 않음");
    B = world({ items: [it], seen: "", popup: true }); B.fn(); await tick();
    ok(B.timers.length === 1 && B.opened === 0, "5 새 안내 + 다른 창이 떠 있음: 닫힐 때까지 기다림(그대로)");
    B.popup = false; if (B.timers[0]) { B.timers[0].f(); await tick(); }
    ok(B.opened === 1 && B.seen === k, "6 창이 닫히면 새 안내를 한 번 띄우고 본 것으로 기억(그대로)");
    B = world({ items: [it], seen: k, popup: false }); B.fn(); await tick();
    ok(B.opened === 0 && B.timers.length === 0, "7 이미 본 안내: 저절로 안 띄움(그대로)");
    B = world({ items: [it], seen: k, popup: true }); B.fn(true); await tick();
    ok(B.opened === 1, "8 홈 상자를 눌러 열 때는 본 안내도 열림(그대로)");
  }
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
