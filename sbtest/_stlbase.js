// 정산 서버 시험 바탕 (ts1055~ts1057): 캠프 · 노선 · 단가 · 한 달치 정산 자료(분실 1건) — 지어낸 아이디만
const M = require("./_srvmini.js");
exports.mk = (dir, now) => {
  const s = M.start(dir, now || "2026-12-01T17:00:00+09:00"), g = s.g, tok = s.tok;
  const call = (fn, ...a) => { try { const r = g[fn](...a); return typeof r === "string" ? JSON.parse(r) : r; } catch (e) { return { ok: false, THROW: String((e && e.message) || e) }; } };
  s.call = call;
  call("adm_campSave", tok, { name: "군포1캠프", rot: "D1,D2" });
  const C1 = call("adm_routeAll", tok).camps[0].id;
  ["200A", "201A", "202A", "203A"].forEach((r) => call("adm_routeSave", tok, { campId: C1, code: r }));
  call("adm_priceSave", tok, C1, [200, 201, 202, 203].map((n) => ({ num: n, level: 2, value: "A", p1: 900, p2: 900, p3: 900, p4: 900, p5: 900 })));
  const row = (cid, route, d, qty, price, inc) => ["배송", cid, route, d, "군포1캠프", "일반", "러너", qty, 0, price, inc, qty * price, qty * inc, qty * (price + inc), 0];
  const raw = []; let i = 0;
  for (let t = Date.parse("2026-10-26T00:00:00Z"); t <= Date.parse("2026-11-25T00:00:00Z"); t += 864e5, i++) { const d = new Date(t).toISOString().slice(0, 10); raw.push(row("d1x", "200A", d, 100 + i, 1000, 50)); if (i % 2) raw.push(row("d2x", "201A", d, 133, 1100, 0)); }
  s.imp = () => call("adm_stlImport", tok, { month: "2026-11", round: 1, file: "t.xlsx", raw: raw, loss: [["2026-10-29", "군포1캠프", "d2x", "분실", "상품", 1, 23000, "러너", "W1", "물건"]] });
  return s;
};
