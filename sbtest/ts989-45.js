// (S989-45) 노선 정보 글: 답이 끊겨 다시 보내도 한 번 · 「처음 가는 노선」: 품앗이 칸에 일감이 두 줄이면 줄마다 제 캠프로
//  사용: node sbtest/ts989-45.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-12T10:00:00+09:00'));
  const g = await ev("(function(){var u=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE})[0];pmUser_=function(){return {id:String(u.id),info:{name:u.name}}};bdCanWrite_=function(){};var c=master_().camps.filter(function(c){return !isStaffCamp_(c.name)})[0].id;var f=function(r,t){return api_routeNoteSave('t',{rid:r,campId:c,route:'101A',text:t||'입구 왼쪽'})};var n=function(){return readAll_(SH.RNOTE).filter(function(o){return o.id}).length};var a=n(),x=f('n1'),y=f('n1'),b=n(),z=f('n2');return [x,y,b-a,z,n()-b]})()");
  ok('노선 정보 글 같은 번호로 다시 보내면 한 번', g[0].ok && g[1].ok && g[0].note.id === g[1].note.id && g[2] === 1, g);
  ok('같은 내용이라도 새로 쓰면 새로', g[3].ok && g[4] === 1 && g[3].note.id !== g[0].note.id, g);
  const f = await ev(`(function(){
    var cs=frCamps_().slice(0,2),A=cs[0].name.replace(/\\s*캠프$/,''),B=cs[1].name.replace(/\\s*캠프$/,''),dr=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&o.workStatus!=='퇴사'})[0];
    schEnsureDates_(parseYmd_('2026-12-10'),parseYmd_('2026-12-13'));
    var h=schHeader_(true),sh=schSheet_(),r=sh.getLastRow()+1,row=[];for(var i=0;i<sh.getLastColumn();i++)row.push('');
    row[h.fixed['행ID']]='PM'+dr.id;row[h.fixed['구분']]=SCH.KIND_PM;row[h.fixed['이름']]=dr.name;
    row[h.dates['2026-12-10']]=A+' 771A';row[h.dates['2026-12-11']]=B+' 772B';row[h.dates['2026-12-13']]=A+' 771A\\n'+B+' 772B';
    sh.getRange(r,1,1,row.length).setValues([row]);
    var one=frFind_('2026-12-13').filter(function(x){return x.id===dr.id&&/77/.test(x.cell)});
    sh.getRange(r,h.dates['2026-12-13']+1).setValue(A+' 771A\\n'+B+' 773C');
    return [one,frFind_('2026-12-13').filter(function(x){return x.id===dr.id&&/77/.test(x.cell)})];
  })()`);
  ok('두 줄 다 가 본 노선이면 알림 없음', f[0].length === 0, f[0]);
  ok('둘째 줄만 처음이면 그 캠프 · 노선만', f[1].length === 1 && f[1][0].units.join() === '773C', f[1]);
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
