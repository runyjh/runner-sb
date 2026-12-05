// (S576) 품앗이 [다시 모집]: 취소 · 마감한 뒤 같은 날 같은 노선을 다시 맡겨 둔 상태에서 예전 일감을 다시 모집하면 같은 노선이 두 번 모집됨
//  맡기기(api_pmGive)는 살아 있는 일감과 겹치면 막는데 다시 모집(pmClose_ reopen)만 안 봄 → 같은 조건으로 막음
//  사용: node sbtest/ts576.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
s.ev("(function () { var o = driverById_('d1'); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', baseRoute: '200AB' }); forgetDriver_(o); return 1; })()");
const row = s.J("adm_schWeek(" + T + ").drivers.filter(function (d) { return d.name === '기사0'; })[0].id");
s.J("adm_schSave(" + T + ", [{ row: '" + row + "', date: '2026-12-05', value: '200AB', old: '' }, { row: '" + row + "', date: '2026-12-06', value: '200AB', old: '' }])");
const D1 = s.ev("createSession_('d1', false).token");
const give = (d) => s.J("api_pmGive('" + D1 + "', { date: '" + d + "', codes: [], price: '1200' })");
const act = (id, a) => s.J("api_pmClose('" + D1 + "', '" + id + "', '" + a + "')");
const st = (id) => s.J("pmJobById_('" + id + "').status");
const alive = (d) => s.J("readAll_(SH.PJOB).filter(function (j) { return pmDate_(j.date) === '" + d + "' && j.status !== PST.CANCEL && j.status !== PST.CLOSED; }).length");
// 1) 취소 → 다시 맡김 → 예전 일감 [다시 모집]
const g1 = give('2026-12-05'); ok(g1 && g1.ok && g1.ids && g1.ids.length === 1, '1 일감 맡기기');
const J1 = g1.ids[0];
ok(act(J1, 'cancel').ok === true, '2 일감 취소');
const g2 = give('2026-12-05'); ok(g2 && g2.ok, '3 같은 날 다시 맡기기');
const J2 = g2.ids[0];
const r = act(J1, 'reopen');
ok(r && r.ok === false && /이미 다시 맡겼습니다/.test(r.msg || ''), '4 새 일감이 살아 있으면 예전 일감 [다시 모집]은 막음 (' + JSON.stringify(r).slice(0, 140) + ')');
ok(alive('2026-12-05') === 1, '5 그날 살아 있는 일감은 하나뿐 (' + alive('2026-12-05') + ')');
ok(st(J1) === s.J('PST.CANCEL'), '6 예전 일감은 취소 그대로');
// 2) 사무실 처리도 같은 길 (pmClose_)
const ra = s.J("adm_pmAction(" + T + ", '" + J1 + "', 'reopen', '')");
ok(ra && ra.ok === false && /이미 다시 맡겼습니다/.test(ra.msg || ''), '7 사무실의 [다시 모집]도 막음');
// 3) 새 일감을 취소하면 예전 일감을 다시 모집할 수 있음
ok(act(J2, 'cancel').ok === true, '8 새 일감 취소');
ok(act(J1, 'reopen').ok === true && st(J1) === s.J('PST.OPEN'), '9 겹치는 일감이 없으면 [다시 모집] 그대로 됨');
// 4) 마감 → 다시 모집 (겹치는 것 없음) · 다른 날 일감은 상관없음
const g3 = give('2026-12-06'); const J3 = g3.ids[0];
ok(act(J3, 'close').ok === true && act(J3, 'reopen').ok === true && st(J3) === s.J('PST.OPEN'), '10 마감 → 다시 모집은 예전 그대로');
ok(act(J1, 'close').ok === true && act(J1, 'reopen').ok === true, '11 다른 날 일감이 살아 있어도 상관없음');
ok.end();
