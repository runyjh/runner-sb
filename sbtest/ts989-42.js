// (S989-42 · 44) 저장은 됐는데 답만 끊겨 같은 내용을 다시 보내면 두 번 들어가던 것 (계산서 · 공지(알림 두 번) · 메모 · 게시판)
//  사용: node sbtest/ts989-42.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-12T10:00:00+09:00'));
  const n = (sh) => ev("readAll_(SH." + sh + ").filter(function(o){return o.id}).length");
  const three = async (name, sh, send, id) => {
    const a = await n(sh), r1 = await send('r' + name), r2 = await send('r' + name), b = await n(sh);
    ok(name + ' 답이 끊겨 같은 번호로 다시 보내면 한 번', r1.ok !== false && r2.ok !== false && b === a + 1 && id(r1) && id(r1) === id(r2), [a, b, r1.msg || id(r1), r2.msg || id(r2)]);
    await send('q' + name); await send(); ok(name + ' 똑같은 내용이라도 새로 넣으면 새로', await n(sh) === b + 2, b);
  };
  const p = { no: '1234567890', name: '가나', ceo: '나', addr: '서울', type: '운수', item: '택배' };
  await three('계산서', 'TAXINV', (x) => ca('adm_tiSave', { rid: x, date: '2026-12-10', sup: p, buy: p, items: [{ name: '배송', price: 110000, qty: 1 }] }), (r) => r.id);
  await three('공지', 'NOTICE', (x) => ca('adm_noticeSave', { rid: x, title: '안내', body: '내용', important: true }), (r) => r.notice && r.notice.id);
  await three('메모', 'MEMO', (x) => ca('adm_memoSave', { rid: x, date: '2026-12-20', content: '할 일' }), (r) => r.memo && r.memo.id);
  const m = await ca('adm_memoSave', { rid: 'd1', date: '2026-12-21', content: '지울 것' }); await ca('adm_memoDelete', m.memo.id);
  const m2 = await ca('adm_memoSave', { rid: 'd1', date: '2026-12-21', content: '지울 것' }); ok('메모 지우고 바로 다시 쓰면 새로', m2.ok && m2.memo.id !== m.memo.id, m2);
  const g = await ev("(function(){var u=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE})[0];pmUser_=function(){return {id:String(u.id),info:{name:u.name}}};bdCanWrite_=function(){};var f=function(){return api_bdSave('t',{rid:'b1',cat:BD_CATS[0],title:'글',body:'내용'})};var a=f(),b=f();var x=bdPostById_(a.id);writeFields_(SH.BPOST,x.row,{status:BD_ST.DEL});bdTouch_();var c=f();return [a,b,c]})()");
  ok('게시판 글 다시 보내도 한 번', g[0].ok && g[0].id === g[1].id, g); ok('게시판 지운 글은 다시 올릴 수 있음', g[2].ok && g[2].id !== g[0].id, g);
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
