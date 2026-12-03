// (S515) 메일 자동 수집의 주간 수행률 · 허위배송: 관리자앱과 같은 주차 계산(S133 해 넘김 · S514 주차의 해)으로 저장
//  (예전: 파일 이름의 해를 모든 주차에 붙임 → 2027-01-04 의 WK53 파일이 2027-W53 … 으로, 2027-01-11 의 WK1 파일의 52 · 53주가 2027년으로 저장)
//  사용: node sbtest/ts515.js <runner-allinone 폴더>
const { start, report } = require('./_srvmini.js');
const ok = report();
const run = (now, name, title, wks) => {
  const T = start(process.argv[2], now);
  const sheets = [{ name: 's', rows: [[title], ['', '', ''].concat(wks.map((w, i) => i ? '' : '배송 수행률')), ['Wave', 'Camp', 'Route'].concat(wks.map((w) => 'WK' + w)), ['D1', '군포1', '212A'].concat(wks.map(() => 0.98))] }];
  return T.J("(function () { var sheets = " + JSON.stringify(sheets) + ", name = " + JSON.stringify(name) + "; var U = mailDetect_(sheets, name); _sysAdmin = { token: '\\u0000sysT', a: { name: '메일 자동수집', loginId: 'mail', status: AST.ACTIVE } }; var r; try { r = mailSave_(U, name, sheets, {}); } catch (e) { r = { err: String(e && e.message || e) }; } _sysAdmin = null; return { kind: U && U.kind, r: r, perf: readAll_(SH.RPERF).filter(function (o) { return o.key; }).map(function (o) { return o.week + ' ' + o.from + '~' + o.to; }).sort(), fake: readAll_(SH.RFAKE).filter(function (o) { return o.key; }).map(function (o) { return o.week; }).sort() }; })()");
};
let x = run('2027-01-04T17:00:00+09:00', '수행률 안내_20270104.xlsx', '주간 수행률 안내 WK53', [50, 51, 52, 53]);
ok(x.kind === 'wk' && x.r.status === '저장' && x.perf.join(',') === '2026-W50 2026-12-06~2026-12-12,2026-W51 2026-12-13~2026-12-19,2026-W52 2026-12-20~2026-12-26,2026-W53 2026-12-27~2027-01-02', '1 1월 4일 메일의 WK53 파일 → 2026년 50~53주 · 날짜 범위도 맞음 (' + JSON.stringify(x.r.err || x.perf) + ')');
ok(/^2026년 WK53$/.test(x.r.period || ''), '1b 수집 기록의 기간 = 2026년 WK53 (' + x.r.period + ')');
x = run('2027-01-11T17:00:00+09:00', '수행률 안내_20270111.xlsx', '주간 수행률 안내 WK1', [51, 52, 53, 1]);
ok(x.perf.map((s) => s.split(' ')[0]).join(',') === '2026-W51,2026-W52,2026-W53,2027-W01', '2 1월 11일 메일의 WK1 파일 → 2027년 1주 + 2026년 51~53주 (' + JSON.stringify(x.r.err || x.perf) + ')');
x = run('2026-11-30T17:00:00+09:00', '수행률 안내_20261130.xlsx', '주간 수행률 안내 WK48', [45, 46, 47, 48]);
ok(x.perf.map((s) => s.split(' ')[0]).join(',') === '2026-W45,2026-W46,2026-W47,2026-W48' && x.r.period === '2026년 WK48', '3 보통 파일은 그대로 (' + JSON.stringify(x.r.err || x.perf) + ')');
x = run('2027-01-04T17:00:00+09:00', '허위배송 안내_20270104.xlsx', '허위배송 처리율 안내 WK53', [52, 53]);
ok(x.kind === 'fk' && x.fake.join(',') === '2026-W52,2026-W53' && !x.perf.length, '4 허위배송 파일도 2026년 52 · 53주 (' + JSON.stringify(x.r.err || x.fake) + ')');
x = run('2027-01-11T17:00:00+09:00', '허위배송 안내_20270111.xlsx', '허위배송 처리율 안내 WK1', [53, 1]);
ok(x.fake.join(',') === '2026-W53,2027-W01', '5 허위배송 WK1 파일 → 2027년 1주 + 2026년 53주 (' + JSON.stringify(x.r.err || x.fake) + ')');
ok.end();
