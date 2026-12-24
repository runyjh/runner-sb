// 가불금 상계 ↔ 마감 · 해제 무작위 시험: ENG=<빌드> node sbtest/sim-adv.js <씨앗> <초>
(async()=>{const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];const M='2026-11',end=Date.now()+(+process.argv[3]||50)*1000;let n=0,bad=0;const say=(...a)=>{bad++;if(bad<10)console.log('■',...a)};
const H=await make(),{ca,ev}=H;H.KD.__setClock(()=>Date.parse('2026-12-12T10:00:00+09:00'));
const dr=await ev("(function(){return stlResult_('"+M+"',false).summary.drivers.filter(function(d){return !d.ceo&&!d.vendor}).map(function(d){return {id:d.id,name:d.name,net:d.net}})})()");
const A=()=>ev("stlRead_('stl_advance').filter(function(r){return r.amt}).map(function(r){return [r.acct,r.date,+stlNum_(r.amt),+stlNum_(r.paid),stlYmd_(r.due),str_(r.memo)]})");
const T0={adv:(await ca('adm_stlTable','advance',M)).rows,adj:(await ca('adm_stlTable','adjust',M)).rows};
const put=async(t,rows)=>{const x=await ca('adm_stlTable',t,M);const r=await ca('adm_stlTableSave',t,M,rows,x.seen||null);if(!r.ok)say(t,r.msg);return r};
const dues=await ev("(function(){var c=stlCfg_(),o=[],d='2026-10-25';for(var i=0;i<90;i++){var x=ymd_(addDays_(parseYmd_(d),i));o.push([x,stlAdvMonth_(x,c)])}return o})()");
while(Date.now()<end&&bad<10){n++;const P=[pk(dr),pk(dr),pk(dr)],adv=[],adj=[];
 for(let i=0;i<5;i++){const p=pk(P);const amt=pk([100000,300000,5000000,9000000,1]);adv.push({name:p.name,acct:p.id,date:'2026-1'+pk([0,1])+'-0'+(1+(R()*9|0)),amt:String(amt),due:R()<.8?pk(dues)[0]:'',paid:R()<.3?String(amt/2|0):'',memo:pk(['','메모','[2026-10 정산 상계 1]']),bank:''})}
 for(let i=0;i<2;i++)if(R()<.5){const p=pk(P);adj.push({month:M,name:p.name,acct:p.id,item:pk(['가불금 상환','가불금 상환','기타 공제']),amt:String(pk([50000,250000,8000000])),memo:''})}
 await put('advance',T0.adv.concat(adv));await put('adjust',T0.adj.concat(adj));const a0=await A();
 const pre=await ca('adm_stlMonth',M,true);const c=await ca('adm_stlClose',M,true);if(!c.ok){say('마감',c.msg);break}
 const a1=await A(),S=await ev("(function(){var c=stlClosedLoad_('"+M+"');var o={};c.summary.drivers.forEach(function(d){if(d.ceo||d.vendor)return;var s=c.slips[d.id];o[d.id]={net:d.net,rep:((s||{}).lines||[]).filter(function(l){return l.name==='가불금 상환'}).reduce(function(a,l){return a+l.amt},0),adv:(s||{}).adv}});return o})()");
 const g={};a1.forEach((r,i)=>{const d=r[3]-a0[i][3];g[r[0]]=(g[r[0]]||0)+d;if(r[3]>r[2])say('상환금 > 가불금',r);if(d<0)say('줄어듦',r)});
 for(const p of new Set(P.map(x=>x.id))){const s=S[p];const left=a0.filter(r=>r[0]===p).reduce((a,r)=>a+Math.max(0,r[2]-r[3]),0);const exp=Math.max(0,Math.min(s.rep,left)-Math.max(0,-s.net));const got=g[p]||0;if(got!==exp&&!(s.rep>left&&got<=left))say('상환 기록',p,'정산서 상환',s.rep,'실입금',s.net,'남은',left,'기록',got,'기대',exp,JSON.stringify(adv.filter(x=>x.acct===p)),JSON.stringify(adj));
  const l1=a1.filter(r=>r[0]===p).reduce((a,r)=>a+Math.max(0,r[2]-r[3]),0);const sl=s.adv?s.adv.left:0;if(sl!==l1)say('잔여 다름',p,'정산서',sl,'표',l1,'실입금',s.net)}
 const u=await ca('adm_stlClose',M,false);if(!u.ok){say('해제',u.msg);break}
 const a2=await A();if(JSON.stringify(a2)!==JSON.stringify(a0))say('해제 뒤 다름',JSON.stringify(a0),JSON.stringify(a2))}
console.log('n',n,'bad',bad);process.exit()})();
