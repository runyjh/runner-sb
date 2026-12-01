// (S391) 올인원 노선관리 › 협상·수수료 › 📜 단가 이력: 서버가 거절하면 이력 칸이 빈 채 단추는 「이력 닫기」이던 것 → 끊겼을 때와 같은 안내 글
//  사용: node sbtest/ts391.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.fnSrc(ad, "function ngLogLoad(") + "\n scope.ngLogLoad = ngLogLoad;";
const run = async (mode) => { const D = F.dom(), toasts = []; let rend = 0; const NG = { log: null };
  const base = { $: D.$, NG, toast: (m) => toasts.push(m), ngLogRender: () => { rend++; }, api: () => mode === "cut" ? Promise.reject(new Error("끊김")) : mode === "deny" ? Promise.resolve({ ok: false, msg: "거절" }) : Promise.resolve({ ok: true, rows: [{ a: 1 }] }) };
  F.run(src, base); base.ngLogLoad(); await F.tick(); return { h: D.els["#ngLog"].innerHTML, toasts, NG, rend }; };
(async () => {
  let r = await run("deny");
  ok(/이력을 불러오지 못했습니다/.test(r.h) && !/불러오는 중/.test(r.h), "서버 거절: 빈 칸 대신 안내 — " + r.h);
  ok(r.toasts.includes("거절") && r.NG.log === null, "서버 안내는 그대로 띄우고 다음에 다시 받음");
  r = await run("cut"); ok(/이력을 불러오지 못했습니다/.test(r.h), "끊김: 예전처럼 안내");
  r = await run("ok"); ok(r.NG.log.length === 1 && r.rend === 1, "받으면 예전처럼 그림");
  ok.end();
})();
