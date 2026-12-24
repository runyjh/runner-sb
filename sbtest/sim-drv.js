// 기사 정보를 마구 바꾼 뒤 처음 값으로 되돌리면 다른 표도 처음과 같은지: ENG=<빌드> node sbtest/sim-drv.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,snap,diff}=H;await ca('adm_schWeek','2026-12-27');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&!titleOf_(o)&&o.schCampId}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})"),camps=[...new Set(drv.map(d=>d.c))];
const COL=['name','loginId','driverType','workStatus','leaveDate','leaveReq','leavePlan','status','schCampId','baseRoute','subId1','subId2','title','insEx','phone','extraAssign','enr','workerId','fixedOff'];
const get=id=>ev("(function(){var o=driverById_('"+id+"'),x={};"+JSON.stringify(COL)+".forEach(function(k){x[k]=o[k]===undefined?'':String(o[k])});return x})()");
const end=Date.now()+(+process.argv[3]||50)*1000;let n=0,bad=0;const no={},seen={};
while(Date.now()<end){n++;const d=pk(drv),o=await get(d.id),S0=snap(),log=[],touched=new Set();
 for(let k=0;k<1+(R()*3|0);k++){const w=R(),z=pk(drv);let f;
  if(w<.12)f={name:'개명'+(R()*1e4|0)};else if(w<.24)f={loginId:'nid'+(R()*1e6|0)};else if(w<.34)f={driverType:pk(['고정','백업','품앗이'])};else if(w<.5)f={workStatus:'퇴사',leaveDate:pk(['2026-12-01','2026-12-20','2026-12-26'])};
  else if(w<.6)f={leaveReq:'2026-12-20',leavePlan:pk(['2026-12-26','2027-02-20'])};else if(w<.68)f={status:'정지'};else if(w<.8)f={subId1:'sub'+(R()*1e6|0)};else if(w<.88)f={baseRoute:z.c===d.c?z.b:o.baseRoute};else if(w<.94)f={schCampId:pk(camps),baseRoute:''};else f={title:pk(['관리자','운영자'])};
  const r=await ca('adm_updateDriver',d.id,f,null);log.push(JSON.stringify(f)+(r.ok?'':' ✗'+r.msg));if(!r.ok)no[r.msg]=(no[r.msg]||0)+1}
 const c=await get(d.id),back={};COL.forEach(k=>{if(c[k]!==o[k])back[k]=o[k]});back._fix=true;const r=await ca('adm_updateDriver',d.id,back,null);if(r.rejoin&&(r.rejoin.leave||[]).length){await ca('adm_leaveUndo',d.id)}
 if(!r.ok){const kk='되돌리기 '+String(r.msg).slice(0,60);if(!seen[kk]){seen[kk]=1;console.log('✗',kk,JSON.stringify(back),log.join(' | '))}}
 const c2=await get(d.id);const df=COL.filter(k=>c2[k]!==o[k]);const D=diff(S0,snap()).filter(x=>!/route_change|노선변경|props|admin_log/.test(x.split(' ')[0]));
 if(df.length||D.length){const key=(df.join()+D.map(x=>x.split(' ')[0]).join()).slice(0,80);if(!seen[key]){seen[key]=1;bad++;if(bad<=12)console.log('■',d.id,log.join(' | '),'\n  남은 값',df.map(k=>k+':'+o[k]+'→'+c2[k]).join(', '),'\n  ',D.map(x=>x.slice(0,700)).join('\n   '))}}}
console.log('n',n,'bad 종류',bad,JSON.stringify(no).slice(0,500));process.exit()})();
