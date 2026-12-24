// 바꿔도 정산 금액이 그대로여야 하는 일(기사 개명 · 아이디 변경 · 소속 이동 · 휴직 등)을 하고 앞뒤 정산을 견줌
//  ENG=<빌드> node sbtest/sim-meta.js <씨앗> <초>
(async()=>{const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const end=Date.now()+(+process.argv[3]||50)*1000;let rnd=0,bad=0,done=0;
while(Date.now()<end&&bad<14){rnd++;const {ca,ev}=await make();
 const look=()=>ev("(function(){var m=stlMonths_().withData,o={};m.forEach(function(q){var r=stlResult_(q,false),s=r.summary||{};o[q]={d:{},w:(s.warns||r.warns||[]).length};(s.drivers||[]).forEach(function(d){o[q].d[d.id]=[d.ownerId||d.vendor,d.supply,d.invoice,d.pay,d.san,d.goy,d.hold]});});return o})()");
 let A=await look();const ms=Object.keys(A),dr=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE}).map(function(o){return {id:o.id,name:o.name,l:o.loginId,c:o.schCampId,v:o._ver}})");
 const own=new Set(ms.flatMap(m=>Object.values(A[m].d).map(x=>x[0]))),U=dr.filter(d=>own.has(d.id)),camps=[...new Set(dr.map(d=>d.c).filter(Boolean))];if(rnd===1)console.log('달',ms,'정산 기사',U.length);
 const log=[];for(let i=0;i<8&&Date.now()<end;i++){const d=pk(U),k=pk(['name','login','camp','type','sub','ws']);const f=k==='name'?{name:'개명'+(R()*1e4|0)}:k==='login'?{loginId:'newid'+(R()*1e5|0)}:k==='camp'?{schCampId:pk(camps)}:k==='type'?{baseRoute:pk(['백업','299A',''])}:k==='sub'?{subId1:'subx'+(R()*1e5|0)}:{workStatus:pk(['휴직','재직'])};
  const r=await ca('adm_updateDriver',d.id,f,null);log.push(d.name+'('+d.l+') '+JSON.stringify(f)+(r.ok?'':' ✗ '+String(r.msg).slice(0,90)));if(!r.ok)continue;done++;
  const B=await look(),E=[];for(const m of ms){const a=Object.values(A[m].d),b=Object.values(B[m].d);const g=L=>{const o={};L.forEach(x=>{const p=o[x[0]]=o[x[0]]||[0,0,0,0,0,0];for(let q=1;q<7;q++)p[q-1]+=x[q]||0});return o},ga=g(a),gb=g(b);
   for(const w of new Set([...Object.keys(ga),...Object.keys(gb)]))if(JSON.stringify(ga[w])!==JSON.stringify(gb[w]))E.push(m+' '+((dr.find(z=>z.id===w)||{}).name||w)+' '+JSON.stringify(ga[w])+' → '+JSON.stringify(gb[w]))}
  if(E.length){bad++;console.log('■',log[log.length-1],'\n   ',E.slice(0,4).join('\n    '))}A=B}
 if(rnd===1)console.log(log.join('\n'))}
console.log('판',rnd,'바꿈',done,'bad',bad);process.exit(0)})();
