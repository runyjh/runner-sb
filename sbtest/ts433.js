// (S433) 계정관리 › 분류 편집: 쓰는 계정이 없는 「기타」 분류를 지우려 하면 「옮길 분류를 다른 것으로 골라 주세요」로 못 지움 (화면은 계정이 없으면 옮길 곳을 안 묻고, 서버 기본값이 「기타」라 자기 자신으로 옮기려는 것으로 봄)
//  사용: node sbtest/ts433.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const op = (o) => s.J("(function () { var r = adm_accCats(" + T + ", " + JSON.stringify(o) + "); return { ok: r.ok, msg: r.msg || '', cats: r.categories || [] }; })()");
s.ev("(function () { appendObj_(SH.ACC, { id: 'A1', category: '쿠팡', service: '쿠팡 어드민', loginId: 'x', status: ACST.ON }); return 1; })()");
let r = op({ action: 'add', name: '임시' });
ok(r.ok && r.cats.indexOf('기타') >= 0, '처음: 「기타」 분류가 있음 — ' + JSON.stringify(r.cats));
r = op({ action: 'delete', name: '기타', moveTo: '' });
ok(r.ok && r.cats.indexOf('기타') < 0, '쓰는 계정이 없는 「기타」: 지워짐 — ' + JSON.stringify(r));
// 쓰는 계정이 있는 분류를 자기 자신으로 옮기려 하면 예전대로 막음
s.ev("(function () { appendObj_(SH.ACC, { id: 'A2', category: '임시', service: '시험', loginId: 'y', status: ACST.ON }); return 1; })()");
r = op({ action: 'delete', name: '임시', moveTo: '임시' });
ok(!r.ok && /다른 것으로/.test(r.msg), '계정이 있는 분류를 자기 자신으로: 예전대로 막음 — ' + JSON.stringify(r));
r = op({ action: 'delete', name: '임시', moveTo: '쿠팡' });
ok(r.ok && /1개/.test(r.msg) && s.J("readAll_(SH.ACC).filter(function (o) { return o.id === 'A2'; })[0].category") === '쿠팡', '다른 분류로 옮기며 지우기: 예전대로 — ' + JSON.stringify(r.msg));
ok.end();
