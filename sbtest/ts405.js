// (S405) 올인원 매입·매출 › 통장 내역: 탭에서 분류를 고쳐 두고(아직 저장 안 함) [통장 내역 올리기]로 파일을 올려 [저장]하면, 목록을 새로 받아 고쳐 둔 분류가 묻지 않고 사라지던 것 → 저장 전에 알려 줌 (S388 · S392 와 같은 규칙)
//  사용: node sbtest/ts405.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.fnSrc(ad, "$('#bkSave').addEventListener('click', () => {") + ");";
const run = async (dirty, rows, answers) => { const asked = []; let saves = 0, loads = 0; const D = F.dom();
  const S = { month: "2026-11", dirty, pv: { rows, months: ["2026-11"] } };
  F.run(src, { $: D.$, S, toast() {}, load: () => { loads++; }, confirm: (m) => { asked.push(m); return answers.shift(); }, api: () => { saves++; return Promise.resolve({ ok: true, saved: 1, replaced: 0 }); } });
  D.els["#bkSave"]._ls.click(); await F.tick(); return { asked, saves, loads }; };
(async () => {
  const A = [{ status: "자동" }], N = [{ status: "미분류" }, { status: "자동" }];
  let r = await run({ k1: { key: "k1" }, k2: { key: "k2" } }, A, [false]);
  ok(r.asked.length === 1 && /저장하지 않은 분류 2줄/.test(r.asked[0]) && /사라집니다/.test(r.asked[0]), "탭에서 고쳐 둔 분류가 있으면 저장 전에 알려 줌 — " + (r.asked[0] || "(안 물음)"));
  ok(r.saves === 0 && r.loads === 0, "[취소]면 저장하지 않고 목록도 그대로");
  r = await run({ k1: { key: "k1" } }, A, [true]);
  ok(r.saves === 1 && r.loads === 1, "[확인]이면 예전처럼 저장하고 목록을 새로 받음");
  r = await run({}, A, []);
  ok(r.asked.length === 0 && r.saves === 1, "고쳐 둔 것이 없으면 예전처럼 묻지 않고 저장");
  r = await run(undefined, A, []);
  ok(r.asked.length === 0 && r.saves === 1, "통장 탭을 아직 안 그린 상태(고친 것 없음)에서도 저장됨");
  r = await run({ k1: { key: "k1" } }, N, [true, false]);
  ok(r.asked.length === 2 && /미분류 1줄/.test(r.asked[0]) && /저장하지 않은 분류 1줄/.test(r.asked[1]) && r.saves === 0, "미분류 확인은 예전 글 그대로 · 그다음에 물음");
  ok.end();
})();
