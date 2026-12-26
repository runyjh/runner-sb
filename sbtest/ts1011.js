// (S1011) 일괄 「퇴사」 · 기사 정보의 퇴사일 · 퇴사 요청일 · 퇴사예정일에 없는 날짜(12-32 · 02-30)를 넣으면 다음 달 날짜로 바뀌어 저장되던 것 → 거절
//  사용: node sbtest/ts1011.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2026-12-01T17:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => s.J(fn + "(" + a.map((x) => JSON.stringify(x)).join(",") + ")");
const T = JSON.stringify(s.tok);
const tk = {}; ["d1", "d2", "d3"].forEach((d) => { tk[d] = s.ev("createSession_(\x27" + d + "\x27, false).token"); });
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const ld = () => s.J("(function () { var o = driverById_('d2'); return { l: str_(o.leaveDate), w: str_(o.workStatus), p: str_(o.leavePlan), q: str_(o.leaveReq) }; })()");
['2026-12-32', '2026-02-30', '2026-11-31', '2026-13-01'].forEach((d) => {
  const r = call('adm_bulkUpdateDrivers', s.tok, ['d2'], { workStatus: '퇴사', leaveDate: d });
  ok(!(r.done || []).length && ld().l === '' && ld().w !== '퇴사', '없는 날짜 ' + d + ' 는 저장되지 않음: ' + JSON.stringify(r).slice(0, 120) + ' / ' + JSON.stringify(ld()));
});
['leaveReq', 'leavePlan'].forEach((k) => {
  const c = {}; c[k] = '2027-02-30';
  const r = call('adm_bulkUpdateDrivers', s.tok, ['d2'], c);
  ok(!(r.done || []).length && ld().p === '' && ld().q === '', k + ' 에 없는 날짜는 저장되지 않음: ' + JSON.stringify(ld()));
});
const g = call('adm_bulkUpdateDrivers', s.tok, ['d2'], { workStatus: '퇴사', leaveDate: '2026-12-31' });
ok((g.done || []).length === 1 && ld().l === '2026-12-31' && ld().w === '퇴사', '있는 날짜는 예전대로 저장: ' + JSON.stringify(ld()));
const g2 = call('adm_bulkUpdateDrivers', s.tok, ['d3'], { workStatus: '퇴사', leaveDate: '2028-02-29' });
ok((g2.done || []).length === 1, '윤년 2-29 는 저장');
end();
