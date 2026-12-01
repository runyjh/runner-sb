// (S377) 올인원 정산관리 안쪽 9곳: 받아 오다 연결이 끊기면 빙글빙글이 계속 남던 것 → 「불러오지 못했습니다」 (서버가 거절했을 때는 원래 비웠음)
//  사용: node sbtest/ts377.js <runner-allinone 폴더>
const L = require("./_spinlib.js"), ad = L.load(process.argv[2]);
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
(async () => {
  const cases = [["loadReportYear", "#stPnl", "연간 리포트"], ["loadTaxPlan", "#stPnl", "세금 일정"], ["loadFund", "#stPnl", "자금"], ["loadBal", "#stPnl", "통장 잔액"], ["loadPnl", "#stPnl", "손익"],
    ["loadFbView", "#stEditor", "프레시백 설정"], ["loadIdsView", "#stEditor", "아이디 관리"], ["loadEditor", "#stEditor", "표 편집", ["rates"]], ["sdrLoad", "#sdrList", "저장소에서 가져오기"]];
  for (const [fn, sel, label, args] of cases) {
    const r = await L.run(ad, fn, args, "cut");
    ok(!r.err && !L.spin(r.out[sel]) && L.failMsg(r.out[sel]), label + ": 끊기면 빙글빙글 대신 안내 글" + (r.err ? " — 오류 " + r.err : "") + " — " + String(r.out[sel]).replace(/<[^>]+>/g, " ").trim().slice(0, 40));
  }
  // 그 사이 다른 탭으로 옮겼으면(paneSeq 바뀜) 새 탭의 빙글빙글은 건드리지 않음
  const r2 = await L.run(ad, "loadFund", [], "cut", (b) => { Promise.resolve().then(() => { b.STX.paneSeq = 2; }); });
  ok(L.spin(r2.out["#stPnl"]), "다른 탭으로 옮긴 뒤 늦게 끊긴 요청은 새 탭 화면을 안 건드림");
  // 이미 그려진 화면(빙글빙글 없음)은 그대로
  const el = { innerHTML: "<table>표</table>", querySelector() { return null; } };
  try { new Function(L.fnSrc(ad, "function spinFail(") + "; return spinFail;")()(el); } catch (e) { el.innerHTML = "오류"; }
  ok(el.innerHTML === "<table>표</table>", "빙글빙글이 없는 화면은 그대로");
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
