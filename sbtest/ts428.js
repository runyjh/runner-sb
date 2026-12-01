// (S428) 기사앱 노선 정보: 글 없이 사진만 붙여 올렸는데 그 사진이 이 글의 사진이 아니면(다른 글 것 · 이미 지워진 것) 글도 사진도 없는 빈 글이 올라감 → 서버에서도 「내용이나 사진을 넣어 주세요」
//  사용: node sbtest/ts428.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const save = (n) => s.J("(function () { rnCampOf_ = function () { return { id: 'C1', name: '군포1 캠프' }; }; var r = api_routeNoteSave(createSession_('d1', false).token, " + JSON.stringify(n) + "); return { ok: r.ok, msg: r.msg || '', id: r.note && r.note.id || (r.item && r.item.id) || '', n: readAll_(SH.RNOTE).length }; })()");
let r = save({ campId: 'C1', route: '200A', text: '', photos: [{ f: 'someone-elses-file' }] });
ok(!r.ok && /내용이나 사진을 넣어 주세요/.test(r.msg) && r.n === 0, '새 글: 글 없이 남의 사진 번호만 → 거절 · 빈 글이 안 생김 — ' + JSON.stringify(r));
r = save({ campId: 'C1', route: '200A', text: '입구 왼쪽', photos: [{ f: 'someone-elses-file' }] });
ok(r.ok && r.n === 1, '글이 있으면 예전대로 올라감 — ' + JSON.stringify(r));
const id = s.J("readAll_(SH.RNOTE)[0].id");
r = save({ id: id, campId: 'C1', route: '200A', text: '', photos: [] });
ok(!r.ok && s.J("readAll_(SH.RNOTE)[0].text") === '입구 왼쪽', '고치기: 글을 비우고 사진도 없으면 거절 · 원래 글 그대로 — ' + JSON.stringify(r));
r = save({ id: id, campId: 'C1', route: '200A', text: '입구 오른쪽' });
ok(r.ok && s.J("readAll_(SH.RNOTE)[0].text") === '입구 오른쪽', '고치기: 글만 바꾸기는 예전대로');
ok.end();
