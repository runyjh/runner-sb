// (S1000) 「처음 가는 노선」: 퇴사 예정(근무상태 퇴사 · 퇴사일이 아직 안 옴) 기사도 그날 일하면 알림 대상 · 퇴사일이 지난 기사는 빠짐
//  사용: node sbtest/ts1000.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
s.g.adm_campSave(s.tok, { name: '군포1캠프', rot: 'D1,D2' });
const r = s.J(`(function(){
  var cs=frCamps_().slice(0,2),A=cs[0].name.replace(/\\s*캠프$/,'');
  var ds=readAll_(SH.DRIVERS).filter(function(o){return o.id&&o.status===ST.ACTIVE;}),a=ds[0],b=ds[1];
  var set=function(o,f){writeFields_(SH.DRIVERS,o._row,f);forgetDriver_(o);};
  set(a,{workStatus:'재직',leaveDate:''}); set(b,{workStatus:'퇴사',leaveDate:'2026-12-10'});
  schEnsureDates_(parseYmd_('2026-11-30'),parseYmd_('2026-12-03'));
  var h=schHeader_(true),sh=schSheet_();
  [a,b].forEach(function(dr){var r=sh.getLastRow()+1,row=[];for(var i=0;i<sh.getLastColumn();i++)row.push('');
    row[h.fixed['행ID']]='PM'+dr.id;row[h.fixed['구분']]=SCH.KIND_PM;row[h.fixed['이름']]=dr.name;
    row[h.dates['2026-11-30']]=A+' 771A';row[h.dates['2026-12-02']]=A+' 779Z';
    sh.getRange(r,1,1,row.length).setValues([row]);});
  var L=frFind_('2026-12-02').filter(function(x){return /779/.test(x.cell);});
  var sent=[];pmPushSend_=function(l){sent=l.map(function(x){return x.driverId;});return l.length;};
  var bd=readAll_(SH.DRIVERS).filter(function(o){return o.id===b.id;})[0];
  return {found:L.map(function(x){return x.id===a.id?'재직기사':x.id===b.id?'퇴사예정기사':x.id;}),units:L.map(function(x){return x.units.join();}),
    seenGone:seenGone_(bd,'2026-12-02'), leaveBlock:pmLeaveBlock_(bd,'2026-12-02')};
})()`);
console.log(JSON.stringify(r));
const r2 = s.J(`(function(){
  var ds=readAll_(SH.DRIVERS).filter(function(o){return o.id&&o.status===ST.ACTIVE;}),b=ds[1];
  writeFields_(SH.DRIVERS,b._row,{workStatus:'퇴사',leaveDate:'2026-12-01'});forgetDriver_(b);
  return frFind_('2026-12-02').filter(function(x){return /779/.test(x.cell);}).map(function(x){return x.id===b.id?'퇴사기사':'재직기사';});
})()`);
const R = []; const rep = (g, m) => { R.push(g); console.log((g ? '정상 ' : '문제 ') + m); };
rep(r.found.indexOf('재직기사') >= 0, '1 재직 기사는 처음 가는 노선 대상');
rep(r.found.indexOf('퇴사예정기사') >= 0, '2 퇴사일(12-10)이 안 지난 퇴사 예정 기사도 대상: ' + r.found.join());
rep(r2.indexOf('퇴사기사') < 0 && r2.indexOf('재직기사') >= 0, '3 퇴사일(12-01)이 지난 기사는 빠짐: ' + r2.join());
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
