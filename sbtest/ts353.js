// (S353) 올인원 게시판 관리: 신고된 댓글 · 글을 글쓴이가 스스로 지우면 신고가 「대기」로 남아 「처리 안 한 신고」 탭이 계속 빨갛고, 다시 공개해야만 지울 수 있었음 → 지워진 대상의 신고는 세지 않음
//  사용: node sbtest/ts353.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-11-23T11:00:00+09:00'));
KDate.__setClock(() => Date.parse('2026-12-01T11:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); 1");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ev("['P1','P2','P3'].forEach(function (id, i) { appendObj_(SH.BPOST, { id: id, cat: BD_CATS[0], title: '글' + i, body: 'b', author: '가', authorId: 'D1', status: i === 2 ? BD_ST.DEL : '', createdAt: nowText_() }); });" +
  "appendObj_(SH.BCMT, { id: 'C1', postId: 'P1', body: 'x', author: '나', authorId: 'D2', status: BD_ST.DEL, createdAt: nowText_() });" +
  "appendObj_(SH.BCMT, { id: 'C2', postId: 'P2', body: 'y', author: '나', authorId: 'D2', status: '', createdAt: nowText_() });" +
  "appendObj_(SH.BCMT, { id: 'C3', postId: 'P3', body: 'z', author: '나', authorId: 'D2', status: '', createdAt: nowText_() });" +
  "[['R1','P1','C1','댓글'],['R2','P2','C2','댓글'],['R3','P3','C3','댓글'],['R4','P3','P3','글']].forEach(function (r) { appendObj_(SH.BREP, { id: r[0], postId: r[1], targetId: r[2], kind: r[3], reporter: '다', reporterId: 'D3', status: '대기', createdAt: nowText_() }); }); 1");
const r = call('adm_bdList', [tok, { status: '전체' }]);
const w = {}; (r.posts || []).forEach((p) => { w[p.id] = p.wait; });
ok(r.ok && r.count['신고'] === 1, '1 처리 안 한 신고 = 살아 있는 댓글의 신고 1건만 (' + JSON.stringify(r.count) + ')');
ok(w.P1 === 0, '2 글쓴이가 지운 댓글의 신고는 안 셈 (' + w.P1 + ')');
ok(w.P2 === 1, '3 살아 있는 댓글의 신고는 그대로 셈 (' + w.P2 + ')');
ok(w.P3 === 0, '4 지워진 글 · 그 글의 댓글에 남은 신고는 안 셈 (' + w.P3 + ')');
const r2 = call('adm_bdList', [tok, { status: '신고' }]);
ok(r2.ok && r2.posts.length === 1 && r2.posts[0].id === 'P2', '5 신고 탭에는 그 글만 (' + (r2.posts || []).map((p) => p.id) + ')');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
