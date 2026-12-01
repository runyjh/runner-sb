// (S435) 배번호: 재허가 신청서에는 등기 안내 단계가 없는데(화면은 재허가에 [기사에게 등기 주소 알림] 단추를 안 보여 줌) 서버는 안 막아, 요청이 오면 기사에게 「등기 발송 안내」 알림이 감
//  사용: node sbtest/ts435.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
s.ev("(function () { pmPushLater_ = function () {}; bibMailInfo_ = function () { return { zip: '12345', addr: '경기 군포시 시험로 1' }; }; appendObj_(SH.BIB, { id: 'b1', driverId: 'd1', name: '기사1', kind: '재허가', status: BST.PRINTED, createdAt: nowText_(), updatedAt: nowText_() }); appendObj_(SH.BIB, { id: 'b2', driverId: 'd2', name: '기사2', kind: '신규', status: BST.PRINTED, createdAt: nowText_(), updatedAt: nowText_() }); return 1; })()");
const noti = (id) => s.J("(function () { pmPushLater_ = function () {}; bibMailInfo_ = function () { return { zip: '12345', addr: '경기 군포시 시험로 1' }; }; var r = adm_bibNotify(" + T + ", " + JSON.stringify(id) + ", 'mail'); return { ok: r.ok, msg: r.msg || '', at: bibById_(" + JSON.stringify(id) + ").mailNotiAt || '' }; })()");
const alerts = () => s.J("readAll_(SH.PALERT).filter(function (a) { return a.kind === 'bib'; }).length");
let r = noti('b1');
ok(!r.ok && /재허가/.test(r.msg) && !r.at && alerts() === 0, '재허가 신청서에 등기 안내: 거절 · 알림 안 감 — ' + JSON.stringify(r) + ' 알림 ' + alerts());
r = noti('b2');
ok(r.ok && !!r.at && alerts() === 1, '신규 신청서(출력 단계): 예전대로 알림 1건 — ' + JSON.stringify(r));
const fs = require('fs'), path = require('path'), ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok(/!re && \(a\.status === '출력' \|\| a\.status === '제출'\) \? '<div class="bmail">/.test(ad), '화면도 재허가에는 등기 안내 단추를 안 보여 줌');
ok.end();
