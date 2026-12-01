// (S392) 올인원 매입·매출 › 통장 내역: 줄을 [✕ 지우기] 하면 목록을 새로 받아, 고쳐 두고 아직 저장 안 한 다른 줄의 분류 · 연결 이름 · 메모가 묻지 않고 사라지던 것 → 지우기 전에 알려 줌 (S388 과 같은 규칙)
//  사용: node sbtest/ts392.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const a = ad.indexOf("lr.addEventListener('click', (e) => {"), src = F.fnSrc(ad.slice(a), "lr.addEventListener('click', (e) => {") + ");";
const run = async (dirty, answer) => { let asked = "", dels = 0, loads = 0; const ls = {};
  const S = { month: "2026-11", dirty, rows: [{ key: "k0", date: "2026-11-03", memo: "이체", amt: 1000 }, { key: "k1", date: "2026-11-04", memo: "입금", amt: 2000 }] };
  F.run(src, { lr: { addEventListener: (ev, fn) => { ls[ev] = fn; } }, S, wn: (n) => String(n), toast() {}, load: () => { loads++; }, confirm: (m) => { asked = m; return answer; }, api: () => { dels++; return Promise.resolve({ ok: true }); } });
  ls.click({ target: { closest: () => ({ dataset: { bkdel: "0" } }) } }); await F.tick(); return { asked, dels, loads }; };
(async () => {
  let r = await run({ k1: { key: "k1" }, k9: { key: "k9" } }, false);
  ok(/줄을 지울까요\?/.test(r.asked) && /저장하지 않은 분류 2줄/.test(r.asked), "고쳐 둔 다른 줄이 있으면 함께 알려 줌 — " + r.asked.replace(/\n/g, " "));
  ok(r.dels === 0 && r.loads === 0, "[취소]면 지우지 않음");
  r = await run({ k0: { key: "k0" } }, true);
  ok(!/저장하지 않은/.test(r.asked) && r.dels === 1 && r.loads === 1, "고친 줄이 지우는 그 줄뿐이면 예전 글 그대로 · 지움");
  r = await run({}, true);
  ok(r.asked === "2026-11-03 이체 1000원 줄을 지울까요?" && r.dels === 1, "고친 것이 없으면 예전과 같은 글 — " + r.asked);
  ok.end();
})();
