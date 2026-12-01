// (S426) 기사앱 게시판: 사무실이 직접 가린 글 · 댓글에도 「신고가 쌓여 다른 기사님께는 가려진 글입니다」 · 「신고로 가려진 댓글입니다」 (신고 0건인데) → 서버가 가려진 까닭(byRep)을 내려 주고 화면이 맞는 까닭을 말함
//  사용: node sbtest/ts426.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), F = require('./_fakedom.js'), ok = M.report(), s = M.start(process.argv[2]);
const o = s.J("(function () { var t1 = createSession_('d1', false).token, t2 = createSession_('d2', false).token, t3 = createSession_('d3', false).token, A = " + JSON.stringify(s.tok) + ";" +
  "var p1 = api_bdSave(t1, { cat: BD_CATS[0], title: '사무실이 가린 글', body: '본문1' }), p2 = api_bdSave(t1, { cat: BD_CATS[0], title: '신고로 가려진 글', body: '본문2' });" +
  "var id1 = bdData_().posts.filter(function (p) { return p.title === '사무실이 가린 글'; })[0].id, id2 = bdData_().posts.filter(function (p) { return p.title === '신고로 가려진 글'; })[0].id;" +
  "api_bdComment(t1, id1, '댓글A', ''); var c1 = bdData_().cmts.filter(function (c) { return c.body === '댓글A'; })[0].id;" +
  "var h1 = adm_bdAction(A, '댓글', c1, 'hide'), h2 = adm_bdAction(A, '글', id1, 'hide');" +
  "appendObj_(SH.DRIVERS, { id: 'd4', loginId: 'd4x', name: '기사4', status: ST.ACTIVE, driverType: '고정' }); var t4 = createSession_('d4', false).token;" +
  "[t2, t3, t4].forEach(function (t) { api_bdReport(t, '글', id2, '시험'); });" +
  "return { a: api_bdPost(t1, id1), b: api_bdPost(t1, id2), saved: [p1.ok, p2.ok, h1.ok, h2.ok] }; })()");
const a = o.a.post || {}, b = o.b.post || {};
ok(o.a.ok && a.status === '숨김' && a.byRep === 0, '서버: 사무실이 가린 글 → byRep 0 — ' + JSON.stringify({ st: a.status, byRep: a.byRep }));
ok((a.comments || []).length === 1 && a.comments[0].hidden === true && a.comments[0].byRep === 0, '서버: 사무실이 가린 댓글 → byRep 0');
ok(o.b.ok && b.status === '숨김' && b.byRep === 1, '서버: 신고 3건으로 가려진 글 → byRep 1 — ' + JSON.stringify({ st: b.status, byRep: b.byRep }));
// 화면: 진짜 그리는 함수에 서버가 준 글을 그대로 넣음
const ix = F.read(process.argv[2], 'Index.html');
const html = (p) => { const D = F.dom(), base = { $: D.$, $$: () => [], escH: (x) => String(x == null ? '' : x), bdAgo: () => '방금' }; F.run('let bdCur = null, bdReply = null;' + F.fnSrc(ix, 'function renderBdPost(p) {') + '; scope.r = renderBdPost;', base); base.r(p); return String(D.$('#bpBody').innerHTML); };
const ha = html(a), hb = html(b);
ok(/사무실에서 가린 글입니다\. 다른 기사님께는 보이지 않습니다\./.test(ha) && !/신고가 쌓여/.test(ha), '화면: 사무실이 가린 글에는 「신고가 쌓여」라고 하지 않음');
ok(/사무실에서 가린 댓글입니다: 댓글A/.test(ha) && !/신고로 가려진 댓글/.test(ha), '화면: 사무실이 가린 댓글');
ok(/신고가 쌓여 다른 기사님께는 가려진 글입니다\. 사무실에서 확인 후 다시 보이게 할 수 있습니다\./.test(hb), '화면: 신고로 가려진 글은 예전 글 그대로');
const hc = html(Object.assign({}, b, { byRep: undefined, comments: [{ id: 'c', author: 'x', hidden: true, body: '' }] }));
ok(/신고가 쌓여/.test(hc) && /🙈 신고로 가려진 댓글입니다\./.test(hc), '화면: 까닭을 모르는 예전 응답은 예전 글 그대로');
ok.end();
