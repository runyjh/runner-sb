// (S387) 올인원 노선관리 › 협상·수수료: 정산서 · 협상안을 못 받아 오면(끊김 · 서버 거절) 「정산서 불러오는 중…」이 계속 남던 것 → 안내
//  + 협상안을 못 받은(또는 아직 받는 중인) 빈 화면에서 저장 · 반영이 눌려 그 해 협상안이 통째로 바뀔 수 있던 것 → 받을 때까지 잠금
//  + 기준 연도를 바꾸면 앞 연도의 적용 시작일 · 자동 반영이 새 연도 칸에 남던 것
//  사용: node sbtest/ts387.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const consts = ["feNum", "feWon", "feMan", "fePct", "sgn", "ngTarget"].map((n) => F.line(ad, new RegExp("  const " + n + " = .*\\n"))).join("");
const src = consts + ["function feShow(", "function ngSetPlan(", "function feRenderRows(", "function feKpi("].map((s) => F.fnSrc(ad, s)).join("\n") + "\n scope.feShow = feShow; scope.feRenderRows = feRenderRows; scope.feKpi = feKpi;";
const setup = (mode) => {
  const D = F.dom(), toasts = []; let renders = 0;
  const NG = { base: "2026", camp: "", st: "", q: "", bd: {}, plan: {}, ed: {}, meta: { start: "2026-01-05", auto: true }, metaDirty: false, busy: false, ver: 0, err: {} };
  const base = { $: D.$, esc: (x) => String(x), NG, RTV: { tab: "fee" }, toast: (m) => toasts.push(m), feRender: () => { renders++; base.feRenderRows(); }, feList: () => [], xpRows: () => [], xpKey: (a, b) => a + "|" + b, pkey: (a, b, c) => a + b + c,
    ngDirtyN: () => Object.keys(NG.ed).length + (NG.metaDirty ? 1 : 0),
    api: (fn) => mode === "cut" ? Promise.reject(new Error("끊김")) : mode === "deny" ? Promise.resolve({ ok: false, msg: "거절" }) : Promise.resolve(fn === "adm_negoBase" ? { ok: true, year: "2026", months: [], vol: {} } : { ok: true, year: "2027", rows: [], meta: { start: "2027-01-04", auto: false } }) };
  D.$("#feRows"); F.run(src, base);
  return { D, NG, base, toasts, n: () => renders };
};
(async () => {
  for (const mode of ["cut", "deny"]) {
    const s = setup(mode), nm = mode === "cut" ? "끊김" : "서버 거절";
    s.base.feShow(); await F.tick();
    ok(/불러오지 못했습니다/.test(s.D.els["#feEmpty"].textContent) && !/불러오는 중/.test(s.D.els["#feEmpty"].textContent), nm + ": 표 아래 「정산서 불러오는 중…」 대신 안내 — " + s.D.els["#feEmpty"].textContent);
    ok(/불러오지 못했습니다/.test(s.D.els["#feKpi"].innerHTML) && !/불러오는 중/.test(s.D.els["#feKpi"].innerHTML), nm + ": 요약 칸도 안내");
    s.NG.ed = { k1: { p1: "950" } }; s.base.feKpi([], undefined);
    ok(s.D.els["#ngSave"].disabled === true && s.D.els["#feApply"].disabled === true, nm + ": 협상안을 못 받은 동안 [협상안 저장] · [지금 반영하기] 잠금");
    ok(s.NG.meta.start === "" && s.NG.meta.auto === false, nm + ": 다른 연도의 적용 시작일 · 자동 반영이 남지 않음");
    if (mode === "deny") ok(s.toasts.includes("거절"), "서버 거절 안내는 그대로 띄움");
  }
  const s = setup("ok"); s.base.feShow(); await F.tick();
  ok(s.NG.plan["2027"] && s.NG.meta.start === "2027-01-04", "받으면 예전처럼 협상안 · 시작일");
  s.NG.ed = { k1: { p1: "950" } }; s.base.feKpi([], s.NG.bd["2026"]);
  ok(s.D.els["#ngSave"].disabled === false && s.D.els["#feApply"].disabled === false, "받은 뒤에는 저장 · 반영을 누를 수 있음");
  ok(!/불러오지 못했습니다/.test(s.D.els["#feEmpty"].textContent), "받았으면 못 받았다는 안내가 없음");
  const clk = F.fnSrc(ad, "$('#rtvFee').addEventListener('click', (e) => {");
  ok(/id === 'ngSave'\) \{ if \(!NG\.busy && NG\.plan\[ngTarget\(\)\]\)/.test(clk) && /id !== 'feApply' \|\| NG\.busy \|\| !NG\.plan\[ngTarget\(\)\]/.test(clk), "단추를 눌렀을 때도 한 번 더 막음");
  ok(/if \(RTV\.tab === 'fee'\) feShow\(\);/.test(F.line(ad, /\$\('#rtReload'\)\.addEventListener.*\n/)), "↻ 새로고침이 협상·수수료 탭에서도 다시 받음");
  ok.end();
})();
