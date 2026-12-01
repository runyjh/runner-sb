// (S386) 올인원 노선관리 › 협상·수수료: 보이는 라우트에 기준 연도 정산서 수량이 하나도 없으면 요약 칸에 「NaN」이 나오던 것 (0 으로 나눔)
//  사용: node sbtest/ts386.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const consts = ["feNum", "feWon", "feMan", "fePct", "sgn"].map((n) => F.line(ad, new RegExp("  const " + n + " = .*\\n"))).join("");
const src = consts + F.fnSrc(ad, "function feKpi(") + "\n scope.feKpi = feKpi;";
const run = (list) => { const D = F.dom(); const base = { $: D.$, esc: (x) => String(x), NG: { base: "2026", ed: {}, plan: { 2027: { rows: {}, meta: {} } }, err: {} }, ngDirtyN: () => 0, ngTarget: () => "2027" }; F.run(src, base); base.feKpi(list, { months: ["2026-10", "2026-11"] }); return D.els["#feKpi"].innerHTML; };
let h = run([{ b: { qty: 0 }, base: 900, np: "", p2c: 800, p2n: 800 }]);
ok(!/NaN/.test(h), "수량이 없는 라우트만 보일 때 「NaN」이 안 나옴 — " + h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60));
ok(/정산서 수량이 없습니다/.test(h), "그 까닭을 알려 줌");
h = run([]);
ok(!/NaN/.test(h), "보이는 라우트가 없을 때도 「NaN」이 안 나옴");
h = run([{ b: { qty: 1000 }, base: 900, np: "950", p2c: 800, p2n: 850 }]);
ok(/평균 원청단가/.test(h) && /900 → /.test(h) && /950/.test(h) && !/NaN/.test(h), "수량이 있으면 예전처럼 요약 — " + h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 50));
ok.end();
