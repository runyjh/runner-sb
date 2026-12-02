// (S475) 백업 기사(기본노선 없음)의 「이번 정산기간 입차한 라우트」(rpfRanRoutes_ — 기사앱 내 노선 성적 · 가중요인 · 허위 배송 범위)가 근무일 규칙(S118 · schWorkDay_)과 달랐던 것
//  예전: 휴무 · 휴가 · 병가 · 미입차 · 비고만 빼서 「용차 213A」 · 「노쇼 214A」 · 등록 안 된 아이디의 「업무등록」 · 「추가업무등록」 칸의 노선도 입차한 라우트로 셈 (출근일 rpfWorkDays_ 는 안 셈)
//  이제: 출근일과 같은 규칙 — 그 기사가 직접 일한 날의 노선만
//  사용: node sbtest/ts475.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
const cells = { '2026-11-26': '212A', '2026-11-27': '212A', '2026-11-28': '용차 213A', '2026-11-29': '노쇼 214A', '2026-11-30': '(zzz999) 업무등록 215A', '2026-12-01': '추가업무등록 216A', '2026-11-25': '217A', '2026-12-02': '218A' };
const r = s.J("(function () { var id = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.status === ST.ACTIVE; })[0].id; rpfMyCells_ = function () { return { cells: " + JSON.stringify(cells) + ", camps: master_().camps || [] }; }; var ran = rpfRanRoutes_(id, '군포1', 10), wd = rpfWorkDays_(id, '군포1', ''); return { pd: ran.period, routes: ran.routes, per: wd.perRoute, total: wd.total, done: wd.done }; })()");
const codes = (r.routes || []).map((x) => x.code + ':' + x.days).sort().join(' ');
ok(r.pd && r.pd.from === '2026-11-26', '0 정산기간 11-26 ~ — ' + JSON.stringify(r.pd));
ok(/212A:2/.test(codes), '1 직접 뛴 노선(212A 이틀)은 그대로 — ' + codes);
ok(!/213A/.test(codes), '2 「용차 213A」 칸은 입차한 라우트가 아님');
ok(!/214A/.test(codes), '3 「노쇼 214A」 칸도 아님');
ok(!/215A/.test(codes) && !/216A/.test(codes), '4 등록 안 된 아이디의 「업무등록」 · 「추가업무등록」 칸도 아님');
ok(!/217A|218A/.test(codes), '5 정산기간 앞 · 오늘 뒤 칸은 예전처럼 안 셈');
const past = Object.keys(r.per || {}).filter((k) => !/218A/.test(k)).map((k) => k.split('|')[1]).sort().join(' ');
ok(past === (r.routes || []).map((x) => x.code).sort().join(' '), '6 오늘까지의 출근일 노선(rpfWorkDays_)과 같은 노선 — ' + past + ' / ' + codes);
ok.end();
