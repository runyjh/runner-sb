// (S394) 올인원: 끊겼을 때 화면에 남던 것 2곳 — ① 업무스케줄 📌 항상 보기 [완료]: 끊기면 그 줄이 흐린 채 남음 ② 설정 › 기사앱 정산서 「보여 줄 기간」: 저장이 안 됐는데(끊김 · 거절) 고른 값이 그대로 보임
//  사용: node sbtest/ts394.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
(async () => {
  const src1 = F.fnSrc(ad, "$('#pinBox').addEventListener('click', (e) => {") + ");";
  for (const mode of ["cut", "deny", "ok"]) {
    const D = F.dom(); let opened = 0; const it = { dataset: { pid: "M1" }, style: {} }, tg = { dataset: { pact: "done" }, checked: true, disabled: false, closest: () => it };
    F.run(src1, { $: D.$, pinned: [{ id: "M1", date: "2026-12-01" }], toast() {}, HM: {}, DSB: {}, openMonth: () => { opened++; }, PQ: { del() {}, memoSave: () => mode === "cut" ? Promise.reject(new Error("끊김")) : Promise.resolve({ ok: mode === "ok", msg: "거절" }) } });
    D.els["#pinBox"]._ls.click({ target: tg }); const dim = it.style.opacity; await F.tick();
    if (mode === "ok") ok(opened === 1, "📌 완료: 되면 예전처럼 다시 그림");
    else ok(dim === ".45" && it.style.opacity === "" && tg.disabled === false && tg.checked === false, "📌 완료 " + (mode === "cut" ? "끊김" : "거절") + ": 흐린 것이 풀리고 다시 누를 수 있음");
  }
  const a = ad.indexOf("$('#cfgApp').addEventListener('change', (e) => {"), src2 = F.fnSrc(ad.slice(a), "$('#cfgApp').addEventListener('change', (e) => {") + ");";
  for (const mode of ["cut", "deny", "ok"]) {
    const D = F.dom(), CFGT = { app: { appRange: "최근 3개월", ex: [] } }, toasts = [];
    F.run(src2, { $: D.$, CFGT, toast: (m) => toasts.push(m), cfgAppSave() {}, api: () => mode === "cut" ? Promise.reject(new Error("끊김")) : mode === "deny" ? Promise.resolve({ ok: false, msg: "거절" }) : Promise.resolve({ ok: true, months: ["2026-11"] }) });
    const sel = D.$("#cfgRange"); sel.id = "cfgRange"; sel.value = "전체";
    D.els["#cfgApp"]._ls.change({ target: sel }); await F.tick();
    if (mode === "ok") ok(sel.value === "전체" && CFGT.app.appRange === "전체" && toasts.length === 1, "보여 줄 기간: 저장되면 고른 값 그대로");
    else ok(sel.value === "최근 3개월" && CFGT.app.appRange === "최근 3개월", "보여 줄 기간 " + (mode === "cut" ? "끊김" : "거절") + ": 저장된 값으로 되돌림 — " + sel.value);
    if (mode === "deny") ok(toasts.includes("거절"), "서버 안내는 그대로");
  }
  ok.end();
})();
