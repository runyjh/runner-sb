// 기사앱 스케줄(내 스케줄 · 캠프 전체) = 관리자 스케줄: 노선 변경 · 이관 · 품앗이 · 이슈 · 퇴사예정을 아무렇게나 넣고 날짜를 지나게 하며 날마다 견줌
//  ENG=<빌드> node sbtest/sim-app.js <씨앗> <초>
(async()=>{const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const end=Date.now()+(+process.argv[3]||50)*1000;let rnd=0,bad=0,cmp=0,ch=0;
while(Date.now()<end&&bad<12){rnd++;const H=await make();const {ca,ev,raw,KD}=H;let now=Date.parse(pk(['2026-12-23','2026-12-29'])+'T10:00:00+09:00');KD.__setClock(()=>now);const ds=n=>new Date(now+9*3600e3+n*864e5).toISOString().slice(0,10);
 const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId,l:o.loginId}})");
 const camps=[...new Set(drv.map(d=>d.c))].slice(0,2),U=drv.filter(d=>camps.includes(d.c)),log=[],L=(m,r)=>log.push(ds(0).slice(5)+' '+m+(r.ok?'':' ✗ '+String(r.msg).slice(0,60)));
 const tok={};
 const mk=async id=>tok[id]=tok[id]||await ev("(function(){return createSession_('"+id+"',true).token})()");
 const wkOf=n=>[...Array(12)].map((_,i)=>ds(n+i));
 await ca('adm_schWeek',ds(0));await ca('adm_schSave',U.flatMap(d=>wkOf(-1).map(x=>({row:d.id,date:x,value:R()<.5?'출근':R()<.5?d.b:R()<.5?'휴무':'',old:''}))));
 for(let day=0;day<3&&bad<12;day++){for(let i=0;i<4;i++){const d=pk(U),x=R(),dt=ds(R()*8|0);
   if(x<.35)L('변경 '+d.name+' '+d.b+' '+dt,await ca('adm_rcSave',{driverId:d.id,date:dt,toCampId:pk(camps),toRoute:pk(['311A','312B',pk(U).b]),force:true}));
   else if(x<.55){const to=String(600+(R()*300|0));L('이관 '+d.b+'→'+to+' '+dt,await ca('adm_rcMove',{fromCampId:d.c,fromNum:d.b.slice(0,3),toNum:to,date:dt,toCampId:R()<.8?d.c:pk(camps),copyPrice:true,backups:[]},false))}
   else if(x<.75){const z=pk(U);L('품앗이 '+dt+' '+d.name+'→'+z.name,await ca('adm_pmCreate',{posterId:d.id,date:dt,kind:'야간',campId:d.c,route:d.b,price:'1100',mode:'confirm',toId:z.id,okLow:true,force:true}))}
   else if(x<.9)L('이슈 '+dt+' '+d.name,await ca('adm_schIssueSave',{driverId:d.id,date:dt,end:dt,result:pk(['노쇼','병가','물량조율']),cut:d.b+' (D1)',kind:'차량고장',reason:'r',sub:'',subWho:'',qty:'',force:true}));
   else L('퇴사예정 '+d.name+' '+dt,await ca('adm_updateDriver',d.id,{leavePlan:dt},null))}
  const ids=[...new Set([...Array(6)].map(()=>pk(U).id))];
  for(const id of ids){const t=await mk(id);const mo=R()<.4?ds(0).slice(0,7):'';const a=await raw('api_mySchedule',[t,mo]),b=await raw('api_campSchedule',[t,mo,'']);
   if(!a.ok||!b.ok){if(!/EXPIRED|MENU_OFF/.test((a.code||'')+(b.code||''))||rnd===1){console.log('앱 오류',a.code,a.msg,b.code,b.msg);bad++}continue}
   const DT=a.dates;const M=await ev("(function(){var D="+JSON.stringify(DT)+",by=rcByDriver_(),lk=schLinkMap_(readAll_(SH.DRIVERS)),o={open:typeof schOpenTo_==='function'?1:0,d:{}};readAll_(SH.DRIVERS).forEach(function(d){if(d.status!==ST.ACTIVE||lk.workerOf[d.id])return;var c=schCellsOf_(d.id,D)||{};var h={};D.forEach(function(x){var r=rcHome_(d,x,by);h[x]=[r.campId,r.baseRoute]});o.d[d.id]={n:d.name,c:c,h:h,lf:schLeaveFrom_(d)}});return o})()");
   const me=M.d[id],E=[];if(!me)continue;cmp++;ch+=DT.some(x=>me.h[x][1]!==me.h[DT[0]][1])?1:0;
   for(const x of DT){if((a.cells[x]||'')!==(me.c[x]||'')&&a.cells[x]!==undefined)E.push(x+' 내칸 앱 '+a.cells[x]+' / 시트 '+me.c[x]);
    const br=(a.baseAt||{})[x]||a.baseRoute;if(br!==me.h[x][1])E.push(x+' 내노선 앱 '+br+' / '+me.h[x][1]);
    const row=b.drivers.find(q=>q.id===id);if(row){const r2=(row.routeAt||{})[x]||row.route;if(r2!==me.h[x][1])E.push(x+' 캠프화면 내노선 '+r2+' / '+me.h[x][1]);if((row.cells[x]||'')!==(a.cells[x]||''))E.push(x+' 캠프화면 내칸 '+row.cells[x]+' / '+a.cells[x])}
    if(!b.noHome){for(const q of b.drivers){if(q.guest||q.id===id)continue;const m=M.d[q.id];if(!m)continue;const off=(q.off||{})[x],inn=m.h[x][0]===b.campId;if(!off&&!inn)E.push(x+' '+m.n+' 이 캠프 아님인데 보임');if(off&&inn&&!(m.lf&&x>=m.lf))E.push(x+' '+m.n+' 이 캠프인데 빠짐');
      if(!off&&inn&&((q.routeAt||{})[x]||q.route)!==m.h[x][1])E.push(x+' '+m.n+' 노선 앱 '+((q.routeAt||{})[x]||q.route)+' / '+m.h[x][1])}
     for(const k in M.d){const m=M.d[k];if(m.h[x][0]===b.campId&&!b.drivers.some(q=>q.id===k)&&!(m.lf&&x>=m.lf)&&!DT.filter(y=>m.h[y][0]===b.campId).every(y=>/휴무/.test(m.c[y]||'')))E.push(x+' '+m.n+' 목록에 없음')}}
   }
   if(E.length){bad++;console.log('■ 씨앗판'+rnd,ds(0),me.n,mo,E.slice(0,6).join('\n    '),'\n  '+log.join('\n  '))}}
  now+=864e5;await ev("(function(){rcApplyDue_();cafeAdTick();return 1})()")}}
console.log('판',rnd,'견줌',cmp,'노선 바뀌는 사람',ch,'bad',bad);process.exit(0)})();
