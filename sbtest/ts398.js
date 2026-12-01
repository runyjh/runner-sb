// (S398) 사무실이 직접 다시 알림을 보낸 날은 그 기사의 저녁 자동 「꼭 확인」 알림을 건너뛰는데, 공지 · 정산서만 알려도 건너뜀 → 꼭 확인(스케줄 · 지시사항 · 허위 배송 · 서류)을 알린 기사만 건너뜀
//  사용: node sbtest/ts398.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const out = (list) => s.J("(function () { pmPushSend_ = function () { return 0; }; pmAlertAdd_ = function () {}; var sent = []; var orig = pmAlertAdd_; pmAlertAdd_ = function (l) { sent = l; }; PropertiesService.getScriptProperties().deleteProperty(SEEN_MAN); _props = null;" +
  "seenPushOut_(" + JSON.stringify(list) + "); return { man: seenManToday_(), sent: sent }; })()");
let o = out([{ driverId: 'd1', name: 'a', title: '📢 공지를 확인해 주세요', text: 't', jobId: 'SC-CHK', kind: 'seen' }, { nd: 0, driverId: 'd2', name: 'b', title: '🧾', text: 't', jobId: 'SL-2026-11', kind: 'slip' }]);
ok(!o.man.d1 && !o.man.d2, '공지 · 정산서만 알린 기사는 저녁 자동 알림을 건너뛰지 않음 — ' + JSON.stringify(o.man));
o = out([{ nd: 1, driverId: 'd1', name: 'a', title: '📅', text: 't', jobId: 'SC-CHK', kind: 'seen' }, { nd: 0, driverId: 'd2', name: 'b', title: '📢', text: 't', jobId: 'SC-CHK', kind: 'seen' }]);
ok(o.man.d1 === 1 && !o.man.d2, '스케줄 · 허위 배송 등 꼭 확인을 알린 기사만 건너뜀');
ok(o.sent.length === 2 && o.sent.every((x) => !('nd' in x)), '알림함에 남기는 줄에는 표시(nd)가 안 들어감');
const src = require('fs').readFileSync(require('path').join(process.argv[2], 'src', 'Seen.gs'), 'utf8');
ok(/kind === 'sch'\) return \{ nd: 1,/.test(src) && /kind === 'fake'\) return \{ nd: 1,/.test(src) && /nd: n\.sch \|\| n\.fake \? 1 : 0/.test(src) && /y\.g === 'need'/.test(src), '스케줄 · 허위 배송 · 묶음 · 메뉴별 알림이 꼭 확인 여부를 붙임');
ok(!/kind === 'notice'\) return \{ nd/.test(src) && /seenPushOut_\(list\.map\(function \(o\) \{ return \{ driverId/.test(src), '공지 알림(공지 확인 알림 · 공지 다시 알림)은 붙이지 않음');
ok.end();
