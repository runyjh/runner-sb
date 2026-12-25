// (S989-34) 받을 기사가 모두 삭제된 공지를 고치면 전체 공지가 되지 않음
//  사용: node sbtest/ts989-34.js [원본 폴더]
const path = require('path'), SRC = process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone');
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const s = require('./_srvmini.js').start(SRC, '2026-12-24T10:00:00+09:00'), T = JSON.stringify(s.tok);
const save = (o) => s.J('adm_noticeSave(' + T + ', ' + JSON.stringify(Object.assign({ title: '개인 안내', body: '내용', status: '게시' }, o)) + ')'), all = () => s.J("readAll_(SH.NOTICE).map(function (o) { return [o.id, o.target, o.targetDrv]; })");
s.ev("appendObj_(SH.DRIVERS, { id: 'D0001', loginId: 'x1', name: '가', status: ST.ACTIVE }); 1");
const b = save({ targetDrv: 'D0001' }), row = all().find((x) => x[2] === 'D0001'); ok('받을 기사가 저장됨', b.ok && row, [b, all()]);
s.ev("(function () { var o = driverById_('D0001'); sheet_(SH.DRIVERS).deleteRow(o._row); forgetDriver_(o); })(); 1");
const c = save({ id: row[0], title: '개인 안내 (오타 고침)', targetDrv: 'D0001' }), r2 = all().find((x) => x[0] === row[0]);
ok('기사가 삭제된 뒤 고치면 저장 안 하고 알려 줌', !c.ok && /받을/.test(c.msg) && r2[2] === 'D0001', [c, r2]);
ok('전체 공지는 그대로 됨', save({ id: row[0], targetDrv: '', target: '' }).ok);
ok('캠프가 있으면 저장됨', save({ target: '안양1', targetDrv: 'D0001' }).ok);
// 화면 파일에 같은 id 가 두 번 없음 (게시판 글 창 = 배번호 메일 창 이름 겹침)
['Admin.html', 'Index.html'].forEach((f) => { const h = require('fs').readFileSync(SRC + '/src/' + f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''), c = {}; (h.match(/\bid="[\w-]+"/g) || []).forEach((x) => { c[x] = (c[x] || 0) + 1; }); ok(f + ' 같은 id 없음', !Object.keys(c).some((k) => c[k] > 1), Object.keys(c).filter((k) => c[k] > 1)); });
console.log(bad ? 'FAIL ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
