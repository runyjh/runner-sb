// (S1083) 기사앱 미리 보기: api_gdList(배송 가이드 목록) · api_docMine · api_docUp · api_docSeen · api_fbpClaim · api_mailNote 가
//  PVW.READ · PVW.WRITE 어디에도 없었음(Preview.gs 머리말 규칙 · ts186) → 미리 보기에서 가이드가 비어 보임
//  → 가이드 목록은 읽기로 · 나머지는 막는 쪽(자료 제출 목록은 민감 서류 사유가 들어 있어 막는 쪽)
//  사용: node sbtest/ts1083.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2027-01-02T10:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => { try { s.ev("_curFn=" + JSON.stringify(fn) + ";1"); return s.J(fn + "(" + a.map((x) => JSON.stringify(x === undefined ? null : x)).join(",") + ")"); } catch (e) { return { THROW: String((e && e.message) || e) }; } };
const dtok = (id) => s.ev("createSession_(\x27" + id + "\x27, false).token");
const R = s.J("PVW.READ"), W = s.J("PVW.WRITE");
const all = s.J("Object.keys(this).filter(function (k) { return /^api_/.test(k) && typeof this[k] === 'function'; }, this)");
const miss = all.filter((f) => f !== "api_batch" && R.indexOf(f) < 0 && W.indexOf(f) < 0); /* api_batch 는 묶음 통로(안의 함수마다 따로 검사 · ts186 과 같음) */
ok(all.length > 50 && miss.length === 0, "1 두 목록 어디에도 없는 api_ 함수 없음 — " + miss.join(", "));
ok(R.filter((f) => W.indexOf(f) >= 0).length === 0, "2 두 목록에 같이 있는 함수 없음");
const PV = "PV" + "ab".repeat(32);
s.ev("cache_().put(pvKey_('" + PV + "'), JSON.stringify({ d: 'd1', a: 'boss', e: Date.now() + 600000 }), 600); 1");
const g = call("api_gdList", PV);
ok(g.ok === true && Array.isArray(g.list), "3 미리 보기에서 배송 가이드 목록이 열림 — " + JSON.stringify(g).slice(0, 120));
ok(call("api_notices", PV).ok === true, "4 공지 읽기는 예전 그대로");
["api_docMine", "api_docUp", "api_docSeen", "api_fbpClaim", "api_eodSave"].forEach((f, i) => {
  const r = call(f, PV);
  ok(r.ok === false && r.code === "PREVIEW", (5 + i) + " " + f + " 는 미리 보기에서 막힘 — " + JSON.stringify(r).slice(0, 100));
});
ok(R.indexOf("api_docMine") < 0, "10 자료 제출 목록(민감 서류 사유)은 읽기 목록에 없음");
console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0);
