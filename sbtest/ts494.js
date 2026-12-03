// (S494) 산재/고용 신고 화면 이름 옆 「퇴사 12/3」 이름표: 퇴사일은 근무상태가 퇴사일 때만 쓰는 값 (Code.gs 기사 칸 설명 · insPostLeave_ · S477 lvShown 과 같은 규칙)
//  예전: insRows_ 가 leave: o.leaveDate 를 근무상태와 상관없이 보내 퇴사를 번복해 재직 · 휴직으로 돌린 기사(서버는 옛 퇴사일을 안 지움)에게도 「퇴사」 이름표
//  사용: node sbtest/ts494.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
s.ev("(function () { [['d1', '', '2026-11-20'], ['d2', '퇴사', '2026-11-21'], ['d3', '휴직', '2026-11-22']].forEach(function (x) { var o = driverById_(x[0]); writeFields_(SH.DRIVERS, o._row, { workStatus: x[1], leaveDate: x[2] }); forgetDriver_(o); }); return 1; })()");
const rows = s.J("(function () { stlResult_ = function () { return { summary: { drivers: ['d1', 'd2', 'd3'].map(function (id, i) { return { id: id, ownerId: id, name: '기사' + i, invoice: 1100000, supply: 1000000 }; }) }, slips: {} }; }; return insRows_('2026-12').rows.map(function (r) { return { id: r.acct, leave: r.leave, post: r.postLeave }; }); })()");
const by = {}; rows.forEach((r) => { by[r.id] = r; });
ok(rows.length === 3, '줄 3개 (' + JSON.stringify(rows) + ')');
ok(by.d1 && by.d1.leave === '', '1 재직으로 돌린 기사(옛 퇴사일 남음)는 이름표 없음 (' + (by.d1 && by.d1.leave) + ')');
ok(by.d3 && by.d3.leave === '', '2 휴직으로 돌린 기사도 이름표 없음 (' + (by.d3 && by.d3.leave) + ')');
ok(by.d2 && /2026-11-21/.test(String(by.d2.leave)), '3 퇴사 기사는 퇴사일 그대로 (' + (by.d2 && by.d2.leave) + ')');
ok(by.d2 && by.d2.post === true && by.d1.post === false, '4 퇴사 후 근무 표시는 예전 그대로');
ok.end();
