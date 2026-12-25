// [S989-71] 사무실이 글을 가렸다 다시 공개해도 「수정됨」(고친 때)이 바뀌지 않음 : ENG=<빌드> node sbtest/ts989-71.js
(async () => {
  const { ca, ev } = await require('./sim-h.js')(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK ' : 'FAIL ') + m); if (!c) bad++; };
  await ev("(function(){appendObj_(SH.BPOST,{id:'P71',cat:'자유',title:'제목',body:'내용',authorId:'x',author:'가',status:BD_ST.OPEN,cmts:'1',reports:'2',createdAt:'2026-12-20 09:00:00',updatedAt:'2026-12-20 09:00:00'});appendObj_(SH.BCMT,{id:'C71',postId:'P71',authorId:'x',author:'가',body:'댓글',status:BD_ST.OPEN,reports:'0',createdAt:'2026-12-20 09:10:00',updatedAt:'2026-12-20 09:10:00'});bdTouch_();return 1})()");
  const p = () => ev("readAll_(SH.BPOST).filter(function(o){return o.id==='P71'}).map(function(o){return [o.status,String(o.reports),String(o.createdAt)===String(o.updatedAt),String(o.cmts)]})[0]");
  let r = await ca('adm_bdAction', '글', 'P71', 'hide'); ok(r.ok !== false && (await p())[0] === '숨김', '가리기 ' + (r.msg || ''));
  r = await ca('adm_bdAction', '글', 'P71', 'show'); const a = await p(); ok(a[0] === '공개' && a[1] === '0', '다시 공개 · 신고 0'); ok(a[2], '「수정됨」 안 붙음');
  await ca('adm_bdAction', '댓글', 'C71', 'delete'); ok((await p())[3] === '0', '댓글 지우면 댓글 수 0'); await ca('adm_bdAction', '댓글', 'C71', 'show'); ok((await p())[3] === '1', '다시 공개하면 1');
  console.log(5 - bad + ' OK / ' + bad + ' FAIL'); process.exit(bad ? 1 : 0);
})();
