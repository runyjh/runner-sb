// 역발행 세금계산서 ↔ 마감 · 해제 · 다시 마감 무작위 시험: ENG=<빌드> node sbtest/sim-ti.js <씨앗> <초>
(async()=>{const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const M='2026-11',end=Date.now()+(+process.argv[3]||50)*1000;let n=0,bad=0,made=0,fixed=0,held=0;const say=(...a)=>{bad++;if(bad<10)console.log('■',...a)};
const H=await make(),{ca,ev}=H;H.KD.__setClock(()=>Date.parse('2026-12-12T10:00:00+09:00'));
await ev("(function(){readAll_(SH.DRIVERS).forEach(function(o,i){writeFields_(SH.DRIVERS,o._row,{tiOn:i%4===3?'':'Y',bizNo:i%7===5?'':'12345'+(10000+i)})});return 1})()");
const G=()=>ev("(function(){var g=tiGroups_(stlResult_('"+M+"',false)),o={};Object.keys(g).forEach(function(k){o[k]={ids:g[k].ids,name:g[k].name,inv:g[k].invoice,supply:g[k].supply,tax:g[k].tax}});return o})()");
const T=()=>ev("readAll_(SH.TAXINV).filter(function(r){return r.id&&r.month==='"+M+"'}).map(function(r){var t=tiOut_(r);return {id:t.id,k:t.supDriverId||t.supId,total:t.total,supply:t.supply,tax:t.tax,nts:t.nts,pub:t.pub,date:t.date,kind:t.kind,note:t.note,it:t.items.map(function(x){return x.name}).join()}})");
const on=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.tiOn==='Y'&&o.bizNo}).map(function(o){return String(o.id)})");
const dr=Object.entries(await G()).map(([k,g])=>({k,id:g.ids[0],name:g.name})),T0=(await ca('adm_stlTable','adjust',M)).rows;
let hand={};
while(Date.now()<end&&bad<10){n++;const adj=[];
 for(let i=0;i<4;i++)if(R()<.6){const p=pk(dr);adj.push({month:M,name:p.name,acct:p.id,item:pk(['매출 분할 수령','매출 분할 수령','분실파손','분실 · 파손','가불금 상환']),amt:String(pk([1,777,50000,250000,3000001])),memo:''})}
 const x=await ca('adm_stlTable','adjust',M),r=await ca('adm_stlTableSave','adjust',M,T0.concat(adj),x.seen||null);if(!r.ok){say('표',r.msg);break}
 // 사무실 손질
 const t0=await T();for(const t of t0){if(R()<.12){const op=pk(['nts:등록','nts:미등록','pub:N','pub:Y','kind:청구','delete']);const b=await ca('adm_tiBulk',[t.id],op);if(!b.ok)say('일괄',b.msg)}}
 const t1=await T(),c=await ca('adm_stlClose',M,true);if(!c.ok){say('마감',c.msg);break}
 const t2=await T(),g=await G(),by={};t2.forEach(t=>(by[t.k]=by[t.k]||[]).push(t));
 for(const k in g){const l=by[k]||[],o=t1.filter(t=>t.k===k),isOn=on.includes(k);
  if(!isOn){if(l.length!==o.length)say('역발행 아닌데 생김',k);continue}
  if(g[k].inv>0&&l.length!==1)say('장수',k,l.length,g[k].inv);
  if(!(g[k].inv>0)){if(l.length!==o.length)say('0원인데 생김',k);continue}
  const t=l[0];if(!t)continue;if(t.supply+t.tax!==t.total)say('합',t);
  if(o[0]&&o[0].nts==='등록'){held++;if(JSON.stringify(o[0])!==JSON.stringify(t))say('등록된 것을 고침',o[0],t);continue}
  if(t.total!==g[k].inv||t.supply!==g[k].supply||t.tax!==g[k].tax)say('금액',k,t,g[k]);
  if(!o[0])made++;else{if(o[0].total!==t.total)fixed++;if(o[0].pub!==t.pub||o[0].kind!==t.kind||o[0].date!==t.date||o[0].id!==t.id)say('손질 사라짐',o[0],t)}}
 const ids=t2.map(t=>t.id);if(new Set(ids).size!==ids.length)say('번호 겹침',ids);
 const f=R()<.3?await ca('adm_tiFromSettle',M,true):null;if(f){const t3=await T();if(JSON.stringify(t3)!==JSON.stringify(t2))say('정산에서 만들기로 달라짐',JSON.stringify(f).slice(0,300))}
 const u=await ca('adm_stlClose',M,false);if(!u.ok){say('해제',u.msg);break}
 if(JSON.stringify(await T())!==JSON.stringify(t2))say('해제로 계산서 바뀜')}
console.log('n',n,'bad',bad,'만듦',made,'고침',fixed,'등록 유지',held);process.exit()})();
