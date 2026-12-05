// (S577) 업무스케줄 메모 · 댓글 지우기: 줄을 먼저 지우고 첨부(저장소 파일)를 지움 → 저장소가 잠깐 안 되면 「오류」인데 메모/댓글은 이미 지워져 있고 첨부 줄만 남음
//  (댓글 첨부는 메모가 살아 있어 새벽 정리도 못 지움) → 첨부를 먼저 지우고, 실패하면 아무것도 안 지움 (다시 누르면 됨)
//  사용: node sbtest/ts577.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const mk = (title) => s.J("adm_memoSave(" + T + ", { date: '2026-12-02', content: '" + title + "' })");
const m1 = mk('첨부 있는 메모'); const MID = (m1.memo || m1).id || s.J("readAll_(SH.MEMO)[0].id");
ok(!!MID, '1 메모 만들기 (' + MID + ')');
const c1 = s.J("adm_memoCmtAdd(" + T + ", '" + MID + "', '댓글 하나')"); const CID = c1.cmt.id;
const addFile = (id, cmt) => s.ev("appendObjs_(SH.MFILE, [{ id: '" + id + "', memoId: '" + MID + "', cmtId: '" + cmt + "', kind: '사진', name: 'a.jpg', mime: 'image/jpeg', size: 10, path: 'memo/" + id + ".jpg', thumb: '', status: '완료', author: '대표', authorId: memoCmtKey_(requireAdmin_(" + T + "), ''), createdAt: nowText_() }]); 1");
addFile('F1', CID); addFile('F2', '');
const cnt = (sh, k, v) => s.J("readAll_(SH." + sh + ").filter(function (o) { return String(o." + k + ") === '" + v + "'; }).length");
// 저장소가 안 될 때 (바탕 서버의 저장소는 늘 실패)
const r1 = s.J("adm_memoCmtDel(" + T + ", '" + CID + "')");
ok(r1 && r1.ok === false, '2 저장소가 안 되면 댓글 지우기는 실패로 답함');
ok(cnt('MCMT', 'id', CID) === 1, '3 실패했으면 댓글은 그대로 남음 (예전: 댓글만 지워지고 첨부 줄이 남음)');
ok(cnt('MFILE', 'id', 'F1') === 1, '4 첨부 줄도 그대로');
const r2 = s.J("adm_memoDelete(" + T + ", '" + MID + "')");
ok(r2 && r2.ok === false, '5 저장소가 안 되면 메모 지우기도 실패로 답함');
ok(cnt('MEMO', 'id', MID) === 1, '6 실패했으면 메모는 그대로 남음');
ok(cnt('MCMT', 'id', CID) === 1 && cnt('MFILE', 'memoId', MID) === 2, '7 댓글 · 첨부 줄도 그대로');
// 저장소가 될 때
s.ev("UrlFetchApp.sbStore = function () { return { ok: true }; }; 1");
ok(s.J("adm_memoCmtDel(" + T + ", '" + CID + "')").ok === true && cnt('MCMT', 'id', CID) === 0 && cnt('MFILE', 'id', 'F1') === 0 && cnt('MFILE', 'id', 'F2') === 1, '8 다시 누르면 댓글과 그 첨부만 지워짐');
const c2 = s.J("adm_memoCmtAdd(" + T + ", '" + MID + "', '둘째 댓글')").cmt.id; addFile('F3', c2);
ok(s.J("adm_memoDelete(" + T + ", '" + MID + "')").ok === true && cnt('MEMO', 'id', MID) === 0 && cnt('MCMT', 'memoId', MID) === 0 && cnt('MFILE', 'memoId', MID) === 0, '9 메모를 지우면 댓글 · 첨부까지 모두 지워짐');
ok(s.J("adm_memoDelete(" + T + ", '" + MID + "')").ok === true && s.J("adm_memoCmtDel(" + T + ", '" + c2 + "')").ok === true, '10 이미 지워진 것은 그대로 「됨」');
ok.end();
