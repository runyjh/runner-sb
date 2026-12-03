// (S495) 품앗이 「맡길 수 있는 내 날」: 용차를 부른 날 · 노쇼 날은 내가 출근하는 날이 아님 (근무일 규칙 schWorkDay_ · 기사앱 SCH_OFFV · S488 과 같게)
//  예전: pmWorkDays_ 가 휴무 · 휴가 · 병가 · 미입차 · 퇴사만 빼서 「용차 201A」 날이 일감 주기 날짜 목록에 나오고 api_pmGive 가 받아 줌 (노쇼 · 「용차 업체」 날은 기본노선으로)
//  「쉬는 날을 올렸습니다」 알림을 받는 사람(pmAvailAlerts_)은 그대로 둠 (알림 받는 사람은 자동으로 안 바꿈)
//  사용: node sbtest/ts495.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
s.ev("(function () { var o = driverById_('d1'); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', baseRoute: '200AB' }); forgetDriver_(o); return 1; })()");
const row = s.J("adm_schWeek(" + T + ").drivers.filter(function (d) { return d.name === '기사0'; })[0].id");
const put = s.J("adm_schSave(" + T + ", [" + [['2026-12-05', '200AB'], ['2026-12-08', '용차 201A'], ['2026-12-09', '용차 히어로 (청구없음)'], ['2026-12-12', '노쇼'], ['2026-12-13', '노쇼 200AB']].map((x) => "{ row: '" + row + "', date: '" + x[0] + "', value: '" + x[1] + "', old: '' }").join(',') + "])");
ok(put && put.ok !== false, '칸 넣기 (' + JSON.stringify(put).slice(0, 80) + ')');
const D1 = s.ev("createSession_('d1', false).token");
const q = s.J("api_pmQuick('" + D1 + "')"), days = (q.days || []).map((d) => d.date + ' ' + d.codes.map((c) => c.code).join(','));
ok(days.some((x) => /^2026-12-05 200A,200B$/.test(x)), '1 출근 날(12/5 200AB)은 맡길 수 있는 날 (' + days.join(' / ') + ')');
ok(!days.some((x) => /12-08/.test(x)), '2 용차 201A 날(12/8)은 목록에 없음');
ok(!days.some((x) => /12-09/.test(x)), '3 용차 업체만 적힌 날(12/9)은 목록에 없음');
ok(!days.some((x) => /12-12|12-13/.test(x)), '4 노쇼 날(12/12 · 12/13)은 목록에 없음');
const give = (dt) => s.J("api_pmGive('" + D1 + "', { date: '" + dt + "', codes: [], price: '1200' })");
['2026-12-08', '2026-12-09', '2026-12-12', '2026-12-13'].forEach((dt, i) => { const r = give(dt); ok(r && r.ok === false && /내 캠프 · 노선이 없습니다/.test(r.msg || ''), (5 + i) + ' ' + dt + ' 맡기기는 거절 (' + JSON.stringify(r).slice(0, 90) + ')'); });
const g5 = give('2026-12-05');
ok(g5 && g5.ok === true, '9 출근 날은 그대로 올라감 (' + JSON.stringify(g5).slice(0, 90) + ')');
// 알림 받는 사람은 그대로: 용차 날 기사도 「쉬는 날을 올렸습니다」 알림 대상 (예전과 같음)
const al = s.J("pmAvailAlerts_('d2', '기사1', ['2026-12-08']).map(function (a) { return a.driverId; })");
ok(al.indexOf('d1') >= 0, '10 알림 받는 사람은 예전 그대로 (' + al.join(',') + ')');
ok.end();
