// (S501) 확인 기록: 명의만 있는 계정(실제 근무자가 연결된 기사 줄)은 「안 봄 · 앱 안 엶」 명단과 다시 알림에서 뺌 — 확인 기록은 근무자 앞으로 남아(S118) 명의 계정이 늘 「안 봄」으로 남던 것 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts501.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { workerId: 'd1' }); forgetDriver_(o); _schLk = null; return 1; })()");
const al = s.J("typeof seenAliasIds_ === 'function' ? seenAliasIds_() : {}");
ok(al.d2 === 'd1' && !al.d1 && !al.d3, '1 명의 계정 = 근무자가 따로 연결된 줄 (' + JSON.stringify(al) + ')');
const ids = s.J("adm_seenList(" + T + ").drivers.map(function (d) { return d.id; })");
ok(ids.indexOf('d2') < 0 && ids.indexOf('d1') >= 0 && ids.indexOf('d3') >= 0, '2 확인 기록 기사 명단에 명의 계정은 없음 (' + ids.join(',') + ')');
const nt = s.J("adm_noticeSave(" + T + ", { title: '시험 공지', body: '내용', important: true })");
const nid = s.J("noticeAll_().map(function (n) { return n.id; })")[0];
const un = s.J("Object.keys(seenUnseen_('notice', '" + nid + "', ''))").sort();
ok(un.join(',') === 'd1,d3', '3 공지 안 본 사람(다시 알림 대상)에 명의 계정은 없음 (' + un.join(',') + ' · 공지 ' + JSON.stringify(nt).slice(0, 60) + ')');
const it = s.J("Object.keys(seenItems_('', true))").sort();
ok(it.indexOf('d2') < 0 && it.indexOf('d1') >= 0, '4 「챙길 사람」 목록에도 없음 (' + it.join(',') + ')');
const one = s.J("Object.keys(seenUnseen_('drv', '', 'd2'))");
ok(one.length === 0, '5 명의 계정 하나만 골라 다시 알림을 눌러도 대상 없음');
s.ev("(function () { var o = driverById_('d2'); writeFields_(SH.DRIVERS, o._row, { workerId: '' }); forgetDriver_(o); _schLk = null; return 1; })()");
ok(s.J("adm_seenList(" + T + ").drivers.map(function (d) { return d.id; })").indexOf('d2') >= 0, '6 연결을 풀면 다시 명단에 나옴');
ok.end();
