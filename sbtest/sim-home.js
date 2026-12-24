// 노선 변경 예약 무작위: 그날의 담당 노선(rcHome_)이 내가 넣은 순서대로의 답과 같은가 · 날짜가 지나 적용돼도 그대로인가
//  ENG=<빌드> node sbtest/sim-home.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,KD}=H;let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
let now=Date.parse('2026-12-10T10:00:00+09:00');KD.__setClock(()=>now);const ds=(n,b)=>new Date((b||now)+9*3600e3+n*864e5).toISOString().slice(0,10);
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
const camps=[...new Set(drv.map(d=>d.c))].slice(0,3),end=Date.now()+(+process.argv[3]||45)*1000;let bad=0,n=0,k=0;
while(Date.now()<end&&bad<6&&k<drv.length){const d=drv[k++],log=[];// 답: 날짜별 담당 (H0 = 지난 기록 · W = 예약)
 let cur={c:d.c,b:d.b},past={},W=[];const today=()=>ds(0);const setPast=(from,v)=>{for(let i=-20;i<=0;i++){const x=ds(i);if(x>=from)past[x]=v}};for(let i=-20;i<=0;i++)past[ds(i)]=cur;
 const want=x=>{if(x<=today())return past[x];let v=cur;for(const w of W.slice().sort((a,b)=>a.d<b.d?-1:1))if(w.d<=x)v=w.v;return v};
 const chk=async()=>{const dates=[];for(let i=-6;i<=8;i++)dates.push(ds(i));const g=await ev("(function(){var o=driverById_('"+d.id+"');return "+JSON.stringify(dates)+".map(function(x){var h=rcHome_(o,x);return h.campId+' '+h.baseRoute})})()");for(let i=0;i<dates.length;i++){const w=want(dates[i]);if(g[i]!==w.c+' '+w.b){bad++;const nm=s=>s.replace(/C\d{10,}/,m=>'캠'+camps.indexOf(m));console.log('다름',d.name,'오늘',today(),dates[i],'나온 것',nm(g[i]),'답',nm(w.c+' '+w.b),'\n   '+log.join('\n   '));return false}}return true};
 for(let s=0;s<7;s++){n++;const x=R();let r;
  if(x<.3){const st=1+(R()*3|0);for(let i=0;i<st;i++){now+=864e5;const t=today();for(const w of W.filter(w=>w.d<=t))cur=w.v;W=W.filter(w=>w.d>t);past[t]=cur}await ev("(function(){rcApplyDue_();return 1})()");log.push('날짜 → '+today())}
  else if(x<.75){const v={c:R()<.6?want(today()).c:pk(camps),b:pk(['311A','312B','313CD','314A'])},dt=ds((R()*10|0)-3);r=await ca('adm_rcSave',{driverId:d.id,date:dt,toCampId:v.c,toRoute:v.b,force:true});log.push('변경 '+dt+' → 캠'+camps.indexOf(v.c)+' '+v.b+(r.ok?(r.dup?' (이미)':''):' ✗'+r.msg));
   if(r.ok){const same=W.filter(w=>w.v.c===v.c&&w.v.b===v.b&&Math.abs(Date.parse(w.d)-Date.parse(dt))<=14*864e5);if(r.dup){const w=same.find(w=>true);W.filter(z=>z.v.c===v.c&&z.v.b===v.b).slice(0,1).forEach(z=>{if(dt<z.d)z.d=dt});const t=today();for(const z of W.filter(z=>z.d<=t)){cur=z.v;setPast(z.d,z.v)}W=W.filter(z=>z.d>t)}else if(dt<=today()){cur=v;setPast(dt,v)}else{W=W.filter(w=>w.d!==dt);W.push({d:dt,v})}}}
  else if(x<.85){const L=((await ca('adm_rcList')).rows||(await ca('adm_rcList')).list||[]).filter(c=>c.driverId===d.id&&c.status==='예약');if(!L.length)continue;const c=pk(L);r=await ca('adm_rcCancel',c.id);log.push('취소 '+c.date+(r.ok?'':' ✗'+r.msg));if(r.ok)W=W.filter(w=>w.d!==c.date)}
  else{const v={c:R()<.6?cur.c:pk(camps),b:pk(['321A','322B'])};r=await ca('adm_updateDriver',d.id,{schCampId:v.c,baseRoute:v.b},null);log.push('기사 정보 → 캠'+camps.indexOf(v.c)+' '+v.b+(r.ok?'':' ✗'+r.msg));if(r.ok){cur=v;past[today()]=v}}
  if(!await chk())break}}
console.log('기사',k,'작업',n,'bad',bad);process.exit(0)})();
