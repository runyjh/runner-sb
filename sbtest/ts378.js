// (S378) 올인원: 목록을 못 받아 오면(끊김 · 서버 거절 둘 다) 빙글빙글 · 「불러오는 중…」이 계속 남던 7곳
//  업무스케줄 달력 · 배번호 목록 · 확인 기록 · 정산 표(+ 휴대폰 요약 · 리포트) · 입금 목록 · 정산 기사 · 대시보드 메모
//  사용: node sbtest/ts378.js <runner-allinone 폴더>
const L = require("./_spinlib.js"), ad = L.load(process.argv[2]);
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
(async () => {
  const cases = [["openMonth", "#calGrid", "업무스케줄 달력", ["2026-12"]], ["loadBib", "#brows", "배번호 목록"], ["loadAppLog", "#alBody", "확인 기록"], ["loadSettle", "#stTable", "정산 표", ["2026-11"]],
    ["loadPay", "#payTable", "입금 목록"], ["loadStDrivers", "#sdTable", "정산 기사"]];
  for (const mode of ["cut", "deny"]) for (const [fn, sel, label, args] of cases) {
    const r = await L.run(ad, fn, args, mode);
    ok(!r.err && !L.spin(r.out[sel]) && L.failMsg(r.out[sel]) && (mode === "cut" || r.toasts.includes("거절")), label + " · " + (mode === "cut" ? "끊김" : "서버 거절") + ": 빙글빙글 대신 안내 글" + (r.err ? " — 오류 " + r.err : ""));
  }
  for (const mode of ["cut", "deny"]) {
    const r = await L.run(ad, "dsMemo", ["2026-12-01"], mode);
    ok(!r.err && !/불러오는 중/.test(r.out["#dsMemoList"]) && L.failMsg(r.out["#dsMemoList"]), "대시보드 메모 · " + (mode === "cut" ? "끊김" : "서버 거절") + ": 「불러오는 중…」 대신 안내 글" + (r.err ? " — 오류 " + r.err : "") + " — " + String(r.out["#dsMemoList"]).slice(0, 60));
  }
  // 정산 달 자료를 기다리던 휴대폰 요약 · 리포트의 빙글빙글도 함께
  const r3 = await L.run(ad, "loadSettle", ["2026-11"], "cut", (b, mk) => { mk("#stMob").innerHTML = '<div style="padding:40px"><div class="spin"></div></div>'; mk("#stPnl").innerHTML = '<div style="padding:30px"><div class="spin"></div></div>'; });
  ok(!L.spin(r3.out["#stMob"]) && !L.spin(r3.out["#stPnl"]), "정산 달 자료를 못 받으면 휴대폰 요약 · 리포트의 빙글빙글도 안내 글로");
  // 받아 둔 정산이 있으면(다른 탭이 따로 받는 중) 리포트 자리는 안 건드림
  const r4 = await L.run(ad, "loadSettle", ["2026-11"], "cut", (b, mk) => { b.STX.sum = { month: "2026-11" }; mk("#stPnl").innerHTML = '<div class="spin"></div>'; });
  ok(L.spin(r4.out["#stPnl"]), "받아 둔 정산이 있으면 다른 탭이 받는 중인 자리는 그대로");
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
