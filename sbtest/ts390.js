// (S390) 올인원 노선관리 › 협상·수수료: 협상안 저장은 됐는데 바로 뒤 다시 받기가 끊기면(또는 거절) 「저장 안 함 N줄」이 남고 「저장했습니다」 안내가 없던 것
//  → 고친 표시를 지우고 안내 · 못 받은 협상안은 예전 것을 보여 주지 않고 잠금(S387 과 같은 안내 · ↻ 새로고침으로 다시 받음) · [지금 반영하기]는 이어서 진행(true)
//  사용: node sbtest/ts390.js <runner-allinone 폴더>
const F = require("./_fakedom.js"), ad = F.read(process.argv[2], "Admin.html"), ok = F.report();
const src = F.line(ad, /  const ngTarget = .*\n/) + F.fnSrc(ad, "function ngSave(") + "\n scope.ngSave = ngSave;";
const setup = (getMode) => {
  const toasts = []; let renders = 0, sets = 0;
  const NG = { base: "2026", bd: {}, plan: { "2027": { rows: { old: { newP1: "900" } }, meta: {} } }, ed: { k1: { p1: "950" } }, meta: { start: "", auto: false }, metaDirty: true, busy: false, err: {} };
  const base = { NG, RTV: { tab: "fee" }, toast: (m) => toasts.push(m), feRender: () => { renders++; }, feKpi() {}, feList: () => [], ngRows: () => [{ campId: "C1", fee: "", newP1: "950" }],
    ngSetPlan: (g) => { sets++; NG.plan[g.year] = { rows: {}, meta: g.meta || {} }; },
    api: (fn) => fn === "adm_negoSave" ? Promise.resolve({ ok: true, n: 1, meta: {} }) : getMode === "cut" ? Promise.reject(new Error("끊김")) : getMode === "deny" ? Promise.resolve({ ok: false, msg: "거절" }) : Promise.resolve({ ok: true, year: "2027", rows: [], meta: {} }) };
  F.run(src, base);
  return { NG, base, toasts, sets: () => sets, n: () => renders };
};
(async () => {
  for (const mode of ["cut", "deny"]) {
    const s = setup(mode), nm = mode === "cut" ? "다시 받기 끊김" : "다시 받기 거절";
    const saved = await s.base.ngSave(); await F.tick();
    ok(saved === true, nm + ": 저장은 된 것으로 돌려줌(반영을 이어서 할 수 있음)");
    ok(Object.keys(s.NG.ed).length === 0 && s.NG.metaDirty === false, nm + ": 「저장 안 함 N줄」이 남지 않음");
    ok(s.toasts.some((t) => /2027년 협상안을 저장했습니다/.test(t) && /새로고침/.test(t)), nm + ": 저장했다는 안내 + 새로고침 안내 — " + s.toasts.join(" / "));
    ok(!s.NG.plan["2027"] && s.NG.err.p2027 === 1, nm + ": 예전 협상안을 그대로 보여 주지 않고 「불러오지 못했습니다」(저장 · 반영 잠금)");
    ok(s.NG.busy === false && s.n() >= 1, nm + ": 바쁨 표시가 풀리고 다시 그림");
  }
  const s = setup("ok"); const saved = await s.base.ngSave(); await F.tick();
  ok(saved === true && s.sets() === 1 && s.NG.plan["2027"] && !s.NG.err.p2027 && Object.keys(s.NG.ed).length === 0, "다시 받기가 되면 예전처럼 새 협상안으로");
  ok(s.toasts.some((t) => /저장했습니다\. \(1줄\)$/.test(t)), "그때는 새로고침 안내가 붙지 않음 — " + s.toasts.join(" / "));
  ok.end();
})();
