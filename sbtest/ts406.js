// (S406) 올인원 기사스케줄: 칸의 지시사항을 비워 저장했는데 지우기가 끊기거나 서버가 거절하면, 화면에서만 지시사항이 사라진 채 남던 것(서버 · 기사앱에는 그대로) → 못 지웠으면 되살림 (S371 과 같은 규칙)
//  사용: node sbtest/ts406.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.fnSrc(ad, "function saveInst(row, dt, text, was) {");
const run = async (how) => { const cur = { id: "I1", reason: "옛 지시" }, other = { id: "I2" }, SD = { issues: [other, cur] }, toasts = []; let paints = 0, calls = [];
  F.run(src + "; saveInst('r1', '2026-12-01', '', '옛 지시');", { SD, instOf: () => (SD.issues.includes(cur) ? cur : null), refreshAfterChange: () => { paints++; }, toast: (m) => toasts.push(m),
    api: (fn, id) => { calls.push(fn + ":" + id); return how === "cut" ? Promise.reject(new Error("끊김")) : Promise.resolve(how === "deny" ? { ok: false, msg: "지울 수 없습니다" } : { ok: true }); } });
  const mid = SD.issues.includes(cur); await F.tick(); return { has: SD.issues.includes(cur), n: SD.issues.length, mid, paints, toasts, calls, hasOther: SD.issues.includes(other) }; };
(async () => {
  let r = await run("ok");
  ok(r.calls[0] === "adm_schIssueDel:I1" && r.mid === false && r.has === false && r.n === 1 && r.hasOther, "지워지면 예전처럼 화면에서도 사라짐");
  r = await run("cut");
  ok(r.mid === false && r.has === true && r.n === 2, "끊겨서 못 지웠으면 지시사항을 되살림 (한 번만)");
  ok(r.paints === 2, "되살린 뒤 화면을 다시 그림 — " + r.paints + "번");
  r = await run("deny");
  ok(r.has === true && r.n === 2 && r.toasts.includes("지울 수 없습니다"), "서버가 거절해도 되살리고 까닭을 알림");
  ok.end();
})();
