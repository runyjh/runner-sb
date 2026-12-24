// 정산월 중간의 이관(번호 변경): 새 번호로 온 쿠팡 정산서 = 번호를 안 바꿨을 때와 기사마다 같은 금액인지 · 12월 정산월(11/26~12/25) · 해 넘겨 마감
//  (pmCollab 경고는 일감 번호가 이미 새 번호라 옛 번호 정산서 쪽이 적게 나옴 → 비교에서 뺌)
//  ENG=<빌드> node sbtest/sim-dec.js <씨앗> <초>
(async()=>{let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const M='2026-12',end=Date.now()+(+process.argv[3]||50)*1000;let n=0,bad=0,mvN=0;const say=(...a)=>{bad++;if(bad<10)console.log('■',...a)};
while(Date.now()<end&&bad<10){n++;const H=await require('./sim-h.js')(),{ca,ev,KD}=H;const clk=t=>KD.__setClock(()=>Date.parse(t+'+09:00'));clk('2026-12-20T10:00:00');await ca('adm_schWeek','2026-12-20');
 const KI=await ev('STL_RAW_IN'),ix=k=>KI.indexOf(k);
 const RW=(await ev("stlReadMonth_('stl_raw','2026-11').map(function(o){return STL_RAW_IN.map(function(k){return o[k]})})")).map(r=>{const x=r.slice();x[ix('date')]=new Date(Date.parse(String(x[ix('date')]).slice(0,10))+31*864e5).toISOString().slice(0,10);return x}).filter(r=>r[ix('date')]<='2026-12-25');
 const camps=await ev("readAll_(SH.CAMPS).map(function(c){return {id:c.id,name:c.name}})");
 const rts=await ev("readAll_(SH.ROUTES).filter(function(r){return r.status!=='정지'}).map(function(r){return {c:r.campId,n:r.g1}})");
 const imp=async(rows,round)=>{const r=await ca('adm_stlImport',{month:M,round,file:'x'+round,raw:rows,loss:[]});if(!r.ok)say('import',r.msg)};
 const comp=()=>ev("(function(){var c=stlCompute_('"+M+"'),o={};c.summary.drivers.forEach(function(d){o[d.id]={name:d.name,qty:d.qty,pay:d.pay,inv:d.invoice,net:d.net,days:d.workDays,profit:d.profit}});return {o:o,w:c.summary.warnings.map(function(w){return w.key+':'+w.items.length})}})()");
 // 이관
 const mv=[],k=1+(R()*3|0),used={};for(let i=0;i<k;i++){const q=pk(rts);if(used[q.c+q.n])continue;used[q.c+q.n]=1;const to=String(880+i),date=pk(['2026-12-21','2026-12-23','2026-12-24','2026-12-25']);
  const pre=await ca('adm_rcMove',{fromCampId:q.c,fromNum:q.n,toNum:to,date,toCampId:q.c,copyPrice:true,backups:[]},false);if(!pre.ok){say('이관',pre.msg);continue}mv.push({c:q.c,cn:(camps.find(c=>c.id===q.c)||{}).name||'',n:String(q.n),to,date})}
 mvN+=mv.length;clk('2027-01-04T10:00:00');await ca('adm_schWeek','2027-01-03');
 const norm=s=>String(s).replace(/\s|캠프$/g,'');
 // 품앗이 몇 개 (이관 전후 날짜)
 await imp(RW,1);const A=await comp();
 let ch=0;const NW=RW.map(r=>{const x=r.slice();for(const m of mv)if(x[ix('date')]>=m.date&&norm(x[ix('camp')]).replace(/캠프$/,'')===norm(m.cn).replace(/캠프$/,'')&&String(x[ix('route')]).replace(/^(\d+).*/,'$1')===m.n){x[ix('route')]=String(x[ix('route')]).replace(/^\d+/,m.to);ch++}return x});
 await imp(NW,2);const B=await comp();
 for(const id of new Set([...Object.keys(A.o),...Object.keys(B.o)]))if(JSON.stringify(A.o[id])!==JSON.stringify(B.o[id]))say('기사 금액 다름',JSON.stringify(A.o[id]),JSON.stringify(B.o[id]),JSON.stringify(mv));
 const w=B.w.filter(x=>!A.w.includes(x));if(w.filter(x=>!/^pmCollab:/.test(x)).length)say('새 경고',w,A.w,JSON.stringify(mv),ch);
 if(!ch)console.log('  바뀐 줄 없음',JSON.stringify(mv),camps.length);
 const c=await ca('adm_stlClose',M,true);if(!c.ok)say('마감',c.msg);const C=await ev("(function(){var o={};stlClosedLoad_('"+M+"').summary.drivers.forEach(function(d){o[d.id]={name:d.name,qty:d.qty,pay:d.pay,inv:d.invoice,net:d.net,days:d.workDays,profit:d.profit}});return o})()");
 if(JSON.stringify(C)!==JSON.stringify(B.o))say('마감본이 계산과 다름');
}
console.log('판',n,'이관',mvN,'bad',bad);process.exit()})().catch(e=>{console.log(e);process.exit(1)});
