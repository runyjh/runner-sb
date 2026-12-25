// (S989-47) 관리자 홈 「게시판 신고」 수 = 게시판 관리의 「신고」 수 (글쓴이가 스스로 지운 글에 남은 신고는 세지 않음)
//  사용: node sbtest/ts989-47.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ev, KD, ca } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-12T10:00:00+09:00'));
  const mk = await ev(`(function(){var n=nowText_();
    ['P1','P2'].forEach(function(p){appendObj_(SH.BPOST,{id:p,cat:'자유',title:p,body:'x',authorId:'a',author:'가',status:BD_ST.OPEN,likes:'',cmts:'0',reports:'1',createdAt:n,updatedAt:n});appendObj_(SH.BREP,{id:'R'+p,kind:'글',targetId:p,postId:p,reporterId:'b',reporter:'나',reason:'',status:'대기',createdAt:n});});
    bdTouch_();return 1})()`);
  const cnt = async () => { const h = await ca('adm_home', true), l = await ca('adm_bdList', {}); return [((h.todo || []).filter((x) => x.k === 'report')[0] || { n: 0 }).n, l.count.신고, h.ok]; };
  let c = await cnt(); ok('신고 2건', mk === 1 && c[2] && c[0] === 2 && c[1] === 2, c);
  await ev("(function(){var r=findRow_(SH.BPOST,'id','P1');writeFields_(SH.BPOST,r,{status:BD_ST.DEL});bdTouch_();return 1})()");
  c = await cnt(); ok('글쓴이가 한 글을 지우면 둘 다 1건', c[0] === 1 && c[1] === 1, c);
  await ca('adm_bdAction', '글', 'P2', 'hide');
  c = await cnt(); ok('처리하면 둘 다 0건', c[0] === 0 && c[1] === 0, c);
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
