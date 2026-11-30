// (S325) 기사앱 러너 업무스케줄(직함자): 반복 · 항상 보기 메모를 고치거나 지우거나 완료한 뒤 다른 달로 가면 30초 동안 예전 내용이 그대로 보이던 것
//  사용: node sbtest/ts325.js <runner-allinone 폴더>
const fs = require("fs"), path = require("path");
const ix = fs.readFileSync(path.join(process.argv[2], "src", "Index.html"), "utf8");
let bad = 0; const ok = (c, m) => { if (c) console.log("통과 " + m); else { bad++; console.log("문제 " + m); } };
const fnSrc = (sig) => { const a = ix.indexOf(sig); if (a < 0) return ""; let d = 0, b = ix.indexOf("{", a + sig.length - 1); for (; b < ix.length; b++) { if (ix[b] === "{") d++; else if (ix[b] === "}") { d--; if (!d) break; } } return ix.slice(a, b + 1); };
(async () => {
  const calls = [];
  const MM = { day: "2026-12-07", months: { "2026-11": { at: Date.now(), memos: [{ id: "M1@2026-11-30", content: "옛 글" }], hol: {} }, "2026-12": { at: Date.now(), memos: [{ id: "M1@2026-12-07", content: "옛 글" }], hol: {} } }, edit: "", seq: 0 };
  const api = (fn, tok, ym) => { calls.push(ym); return Promise.resolve({ ok: true, memos: [{ id: "M1@" + ym, content: "새 글" }], holidays: {}, pinned: [] }); };
  const mmLoad = new Function("MM", "store", "TOKEN", "api", "pmOk", "$", "escH", "mmPaint", "netErr", fnSrc("function mmLoad(force)") + "\n return mmLoad;")(MM, { get: () => "tok" }, "T", api, (r) => r && r.ok, () => ({}), (x) => x, () => {}, () => {});
  ok(typeof mmLoad === "function", "1 업무스케줄 읽기 함수가 있음");
  await mmLoad(); ok(calls.length === 0 && !!MM.months["2026-11"], "2 그냥 열 때: 방금 받은 달은 다시 안 받고 다른 달 보관도 그대로");
  await mmLoad(true);
  ok(calls.join() === "2026-12" && MM.months["2026-12"].memos[0].content === "새 글", "3 새로 받기: 보던 달을 새로 받음");
  ok(!MM.months["2026-11"], "4 새로 받기: 보관해 둔 다른 달은 버림 (예전: 고치기 전 글이 남음)");
  MM.day = "2026-11-30"; await mmLoad();
  ok(calls.join() === "2026-12,2026-11" && MM.months["2026-11"].memos[0].content === "새 글", "5 그 뒤 다른 달로 가면 새로 받아 고친 글이 보임");
  console.log(bad ? "문제 " + bad + "가지" : "모두 통과"); process.exit(bad ? 1 : 0);
})();
