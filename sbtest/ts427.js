// (S427) 배번호 상태 바꾸기: 화면은 단계마다 누를 수 있는 단추만 보여 주는데 서버는 지금 단계를 안 봄 → 다른 PC 가 이미 허가한 신청서를 옛 화면에서 [다시 작성으로] · [반려 처리] 하면 되돌아가고, [허가]를 두 번 누르면 기사에게 「허가가 났습니다」 알림이 또 감
//  사용: node sbtest/ts427.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
s.ev("(function () { pmPushLater_ = function () {}; ['b1','b2','b3'].forEach(function (id, i) { appendObj_(SH.BIB, { id: id, driverId: 'd' + (i + 1), name: '기사' + i, kind: '신규', status: BST.SUBMITTED, createdAt: nowText_(), updatedAt: nowText_() }); }); return 1; })()");
const act = (id, a, v) => s.J("(function () { pmPushLater_ = function () {}; var r = adm_bibStatus(" + T + ", " + JSON.stringify(id) + ", " + JSON.stringify(a) + ", " + JSON.stringify(v == null ? '' : v) + "); return { ok: r.ok, msg: r.msg || '', st: bibById_(" + JSON.stringify(id) + ").status }; })()");
const alerts = () => s.J("readAll_(SH.PALERT).filter(function (a) { return a.kind === 'bib'; }).length");
let r = act('b1', 'approve', '경기90배1234');
ok(r.ok && r.st === '최종서류' && alerts() === 1, '제출 → 허가: 됨 · 기사 알림 1건 — ' + JSON.stringify(r));
r = act('b1', 'approve', '경기90배1234');
ok(!r.ok && /이미 다른 단계/.test(r.msg) && alerts() === 1, '허가를 한 번 더(옛 화면 · 두 번 누름): 거절 · 알림이 또 안 감 — ' + JSON.stringify(r) + ' 알림 ' + alerts());
r = act('b1', 'reopen');
ok(!r.ok && r.st === '최종서류', '이미 허가한 신청서를 옛 화면에서 [다시 작성으로]: 거절 · 단계 그대로 — ' + JSON.stringify(r));
r = act('b1', 'reject', '사유');
ok(!r.ok && r.st === '최종서류', '이미 허가한 신청서를 [반려 처리]: 거절');
r = act('b1', 'submit');
ok(!r.ok && r.st === '최종서류', '이미 허가한 신청서를 [제출 완료]: 거절');
// 화면이 단추를 보여 주는 단계에서는 예전대로
r = act('b2', 'reject', '서류 미비'); ok(r.ok && r.st === '반려', '제출 → 반려: 됨');
r = act('b2', 'reopen'); ok(r.ok && r.st === '작성', '반려 → 다시 작성: 됨');
r = act('b2', 'submit'); ok(r.ok && r.st === '제출', '작성 → 제출 완료: 됨');
r = act('b3', 'reopen'); ok(r.ok && r.st === '작성', '제출 → 다시 작성: 됨');
r = act('b3', 'approve', '경기90배5678'); ok(!r.ok && r.st === '작성', '작성 단계에서 허가: 거절 (화면에 단추 없음)');
// 화면의 단추 규칙과 서버 규칙이 같은지
const fs = require('fs'), path = require('path'), ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok(/submit: a\.status === '출력' \|\| a\.status === '작성', approve: a\.status === '제출', reject: a\.status === '출력' \|\| a\.status === '제출',\s*reopen: a\.status === '반려' \|\| a\.status === '제출' \|\| a\.status === '출력'/.test(ad), '화면의 단추 규칙이 서버와 같음');
ok.end();
