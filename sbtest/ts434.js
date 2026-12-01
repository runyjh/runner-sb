// (S434) 계정관리 › 분류 편집: 분류 칸이 빈 계정은 화면이 「기타」로 세고 「"기타" 분류의 계정 N개를 어느 분류로 옮길까요?」라고 묻는데, 서버는 칸이 정확히 「기타」인 줄만 옮겨 빈 칸 계정이 그대로 남음 (지운 「기타」 칸이 화면에 계속 보임)
//  사용: node sbtest/ts434.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const op = (o) => s.J("(function () { var r = adm_accCats(" + T + ", " + JSON.stringify(o) + "); return { ok: r.ok, msg: r.msg || '', cats: r.categories || [] }; })()");
const cat = (id) => s.J("readAll_(SH.ACC).filter(function (o) { return o.id === " + JSON.stringify(id) + "; })[0].category");
s.ev("(function () { appendObj_(SH.ACC, { id: 'A1', category: '', service: '분류 없는 계정', loginId: 'x', status: ACST.ON }); appendObj_(SH.ACC, { id: 'A2', category: '기타', service: '기타 계정', loginId: 'y', status: ACST.ON }); appendObj_(SH.ACC, { id: 'A3', category: '쿠팡', service: '쿠팡 어드민', loginId: 'z', status: ACST.ON }); return 1; })()");
// 자기 자신으로는 못 옮김 (빈 칸 계정도 「기타」 계정으로 셈)
let r = op({ action: 'delete', name: '기타', moveTo: '' });
ok(!r.ok && /다른 것으로/.test(r.msg) && cat('A1') === '' && cat('A2') === '기타', '「기타」(빈 칸 포함 2개)를 자기 자신으로: 막음 · 자료 그대로 — ' + JSON.stringify(r.msg));
r = op({ action: 'delete', name: '기타', moveTo: '메일' });
ok(r.ok && /2개/.test(r.msg), '「기타」 지우며 메일로: 화면이 센 2개가 옮겨졌다고 안내 — ' + JSON.stringify(r.msg));
ok(cat('A1') === '메일' && cat('A2') === '메일', '분류가 빈 계정도 함께 옮겨짐 — ' + cat('A1') + ' / ' + cat('A2'));
ok(cat('A3') === '쿠팡' && r.cats.indexOf('기타') < 0, '다른 분류는 그대로 · 「기타」는 목록에서 빠짐');
// 다른 분류를 옮길 때는 빈 칸을 건드리지 않음
s.ev("(function () { appendObj_(SH.ACC, { id: 'A4', category: '', service: '또 빈 계정', loginId: 'w', status: ACST.ON }); return 1; })()");
r = op({ action: 'rename', name: '쿠팡', newName: '쿠팡2' });
ok(r.ok && cat('A3') === '쿠팡2' && cat('A4') === '', '다른 분류 이름 바꾸기: 빈 칸 계정은 그대로');
ok.end();
