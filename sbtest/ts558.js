// S558 (대표 결정 12-05): 백업 기사(기본노선 없음)의 「이번 정산기간 입차한 노선」(rpfRanRoutes_)에 품앗이로 받아 뛴 날의 노선도 넣음
//   예전: 기사스케줄 본인 줄 칸에 적힌 노선만 — 품앗이 배차 확정은 「품앗이 줄」에 적혀 빠짐 (출근일 rpfWorkDays_ 는 S118 부터 셈 → 엇갈림)
//   규칙은 출근일과 같게: 배차 확정 · 본인 칸이 근무가 아닌 날만 · 오늘까지
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
const cells = { '2026-11-26': '212A', '2026-11-27': '212A', '2026-11-28': '휴무', '2026-11-30': '213A' };
const r = s.J("(function () { var id = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.status === ST.ACTIVE; })[0].id; rpfMyCells_ = function () { return { cells: " + JSON.stringify(cells) + ", camps: master_().camps || [] }; };" +
  " var J = function (d, route, st, acc) { return { id: 'J' + d + route, status: st, acceptedId: acc, date: d, camp: '군포1캠프', route: route }; };" +
  " pmData_ = function () { return { jobs: [J('2026-11-28', '220AB', PST.DONE, id), J('2026-11-29', '221A', PST.DONE, id), J('2026-11-30', '222A', PST.DONE, id), J('2026-11-29', '223A', PST.OPEN, id), J('2026-11-29', '224A', PST.DONE, 'OTHER'), J('2026-12-02', '225A', PST.DONE, id), J('2026-11-25', '226A', PST.DONE, id)], apps: [] }; };" +
  " var ran = rpfRanRoutes_(id, '군포1', 0), wd = rpfWorkDays_(id, '군포1', ''); return { routes: ran.routes, per: wd.perRoute }; })()");
const codes = (r.routes || []).map((x) => x.code + ':' + x.days).sort().join(' ');
ok(/212A:2/.test(codes) && /213A:1/.test(codes), '1 본인 칸에 적힌 노선은 예전 그대로 — ' + codes);
ok(/220A:1/.test(codes) && /220B:1/.test(codes), '2 칸이 휴무인 날 품앗이로 받아 뛴 노선(220AB)이 들어감');
ok(/221A:1/.test(codes), '3 칸이 빈 날 품앗이로 받아 뛴 노선(221A)이 들어감');
ok(!/222A/.test(codes), '4 본인 칸에 이미 근무가 적힌 날의 품앗이는 두 번 안 셈(출근일과 같은 규칙)');
ok(!/223A/.test(codes) && !/224A/.test(codes), '5 확정 안 된 일감 · 다른 기사가 받은 일감은 안 셈');
ok(!/225A/.test(codes) && !/226A/.test(codes), '6 오늘 뒤 · 정산기간 앞 일감은 안 셈');
const past = Object.keys(r.per || {}).filter((k) => !/225A/.test(k)).map((k) => k.split('|')[1]).sort().join(' ');
ok(past === (r.routes || []).map((x) => x.code).sort().join(' '), '7 오늘까지의 출근일 노선(rpfWorkDays_)과 같은 노선 — ' + past + ' / ' + codes);
ok.end();
