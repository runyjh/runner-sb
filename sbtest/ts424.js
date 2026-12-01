// (S424) 명의 계정으로 들어온 기사가 허위 배송 안내 [확인했습니다]를 눌러도 다시 뜸 — 확인(api_fakeAck)만 로그인 계정 그대로 찾아서 근무자 앞으로 적힌 줄을 못 닫음 → 근무자 기록으로 (api_seen · api_seenAck 와 같은 규칙 · S118)
//  사용: node sbtest/ts424.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { workerId: 'd1' }); forgetDriver_(o); appendObj_(SH.SEEN, { kind: SEEN_KIND.FAKE, driverId: 'd1', name: 'a', key: 'W|2026-W48', text: '허위배송 3등급', at: nowText_() }); appendObj_(SH.SEEN, { kind: SEEN_KIND.FAKE, driverId: 'd3', name: 'c', key: 'W|2026-W48', text: 'x', at: nowText_() }); return 1; })()");
const left = () => s.J("readAll_(SH.SEEN).filter(function (o) { return o.kind === SEEN_KIND.FAKE && !o.ackAt; }).map(function (o) { return o.driverId; })");
const shown = s.J("(function () { var r = api_seen(createSession_('d2', false).token, []); return (r.fakes || []).length; })()");
ok(shown === 1, '명의 계정(d2 → 근무자 d1)으로 들어오면 근무자의 허위 배송 안내가 뜸 — ' + shown);
const r = s.J("api_fakeAck(createSession_('d2', false).token, [])");
ok(r.ok && r.n === 1, '[확인했습니다] → 근무자 줄이 닫힘 (n=' + r.n + ')');
ok(JSON.stringify(left()) === '["d3"]', '다른 기사 줄은 그대로 — ' + JSON.stringify(left()));
const r2 = s.J("api_fakeAck(createSession_('d3', false).token, [])");
ok(r2.ok && r2.n === 1 && left().length === 0, '명의 계정이 아닌 기사는 예전대로');
ok.end();
