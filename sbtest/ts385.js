// (S385) 올인원 계정관리 비밀번호 [보기]: 20초 뒤 저절로 가리는 타이머를 안 지워, 보기 → 가리기 → 다시 보기를 20초 안에 하면 앞 타이머가 일찍 가리던 것
//  사용: node sbtest/ts385.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const sig = "$('#acRows').addEventListener('click', (e) => {";
const src = F.line(ad, /  const acHideT = \{\};.*\n/) + F.fnSrc(ad, sig) + ");";
(async () => {
  const D = F.dom(); let now = 0; const timers = [];
  const base = { $: D.$, acShown: {}, AC: { accounts: [] }, renderAccounts() {}, toast() {},
    setTimeout: (fn, ms) => { const t = { fn, at: now + ms, off: false }; timers.push(t); return t; }, clearTimeout: (t) => { if (t) t.off = true; },
    api: () => Promise.resolve({ ok: true, password: "pw1" }) };
  F.run(src, base);
  const click = () => D.els["#acRows"]._ls.click({ target: { closest: (q) => (q === "[data-pw-show]" ? { dataset: { pwShow: "A1" } } : null) } });
  const go = (t) => { now = t; timers.filter((x) => !x.off && x.at <= now).forEach((x) => { x.off = true; x.fn(); }); };
  click(); await F.tick(); ok(base.acShown.A1 === "pw1", "보기 → 보임");
  go(5000); click(); await F.tick(); ok(!base.acShown.A1, "가리기 → 가려짐");
  go(10000); click(); await F.tick(); ok(base.acShown.A1 === "pw1", "다시 보기 → 보임");
  go(21000); ok(base.acShown.A1 === "pw1", "첫 보기에서 20초가 지나도(다시 본 지 11초) 그대로 보임");
  go(29000); ok(base.acShown.A1 === "pw1", "다시 본 지 19초 — 아직 보임");
  go(30500); ok(!base.acShown.A1, "다시 본 지 20초가 지나면 저절로 가림");
  ok.end();
})();
