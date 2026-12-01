// (S388) 올인원 매입·매출 › 통장 내역: 분류 · 연결 이름 · 메모를 고치고 저장 전에 달을 바꾸면 묻지 않고 사라지던 것 → 물어봄
//  사용: node sbtest/ts388.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.line(ad, /\$\('#bkMonth'\)\.addEventListener\('change'.*\n/);
const run = (dirty, answer) => { const D = F.dom(); let loads = 0, asked = ""; const S = { month: "2026-11", dirty };
  F.run(src, { $: D.$, S, load: () => { loads++; }, confirm: (m) => { asked = m; return answer; } });
  const e = { target: { value: "2026-10" } }; D.els["#bkMonth"]._ls.change(e); return { loads, asked, S, v: e.target.value }; };
let r = run({ a: 1, b: 1 }, false);
ok(/저장하지 않은 분류 2줄/.test(r.asked), "고친 줄이 있으면 물어봄 — " + r.asked);
ok(r.loads === 0 && r.S.month === "2026-11" && r.v === "2026-11" && Object.keys(r.S.dirty).length === 2, "[취소]면 그 달에 그대로 · 고친 것도 그대로");
r = run({ a: 1 }, true);
ok(r.loads === 1 && r.S.month === "2026-10", "[확인]이면 다른 달로");
r = run({}, false);
ok(r.loads === 1 && r.asked === "" && r.S.month === "2026-10", "고친 것이 없으면 묻지 않고 예전처럼");
ok.end();
