// 마감보고 물량조율: 무작위 칸(출근 · 일부 노선 · 회전 · 품앗이)에서 기사가 물량조율을 적고 → 20시 자동 등록 → 무작위로 되돌림 · 제외 · 이슈 지움 → 모두 지우면 칸이 처음과 같은지
//  사용: ENG=<빌드 폴더> node sbtest/sim-eod.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,raw,KD}=H;const clk=(t)=>KD.__setClock(()=>Date.parse(t+'+09:00'));clk('2026-12-24T09:00:00');
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
await ca('adm_appCfgSet',{menu:{eod:true}});
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]+$/.test(o.baseRoute)&&!titleOf_(o)&&o.driverType!=='백업'}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
const by={};drv.forEach(d=>(by[d.c]=by[d.c]||[]).push(d));const camps=Object.keys(by).filter(c=>by[c].length>=4);
const cell=(id,d)=>ev("schCellsOf_('"+id+"',['"+d+"'])['"+d+"']||''");
const setc=async(id,d,v)=>{const o=await cell(id,d);if(o!==v)return ca('adm_schSave',[{row:id,date:d,value:v,old:o}])};
const issOf=(ids,d)=>ev("schIssues_().filter(function(x){return "+JSON.stringify(ids)+".indexOf(x.driverId)>=0&&x.date<='"+d+"'&&(x.end||x.date)>='"+d+"'})");
let sk=0,n=0,bad=0,D=0,why={},okn=0,used={};const t0=Date.now();
while(Date.now()-t0<(+process.argv[3]||50)*1000){const d=new Date(Date.UTC(2026,11,25+(D++%20))).toISOString().slice(0,10);clk(d+'T09:00:00');
 const [P,X,Z]=by[pk(camps)].slice().sort(()=>R()-.5),log=[],T={};const prob=[];if([P,X,Z].some(p=>used[d+p.id])){sk++;if(sk>3000)break;continue}[P,X,Z].forEach(p=>used[d+p.id]=1);
 for(const p of [P,X,Z])T[p.id]=await ev("createSession_('"+p.id+"',true).token");
 for(const i of await issOf([P.id,X.id,Z.id],d))await ca('adm_schIssueDel',i.id);
 const c1=P.b.slice(0,4),extra=X.b;const v0=pk(['출근','출근',P.b,c1,c1+' (D1,D2)',P.b+','+extra,extra+' (D1)','휴무']);
 await setc(X.id,d,pk(['출근','휴무',X.b]));await setc(Z.id,d,pk(['휴무','출근']));await setc(P.id,d,v0);
 for(const i of await issOf([P.id,X.id,Z.id],d))await ca('adm_schIssueDel',i.id);
 let job='';const cells0={};for(const p of [P,X,Z])cells0[p.id]=await cell(p.id,d);log.push(d+' '+P.b+' ['+cells0[P.id]+'] X '+X.b+' ['+cells0[X.id]+'] Z ['+cells0[Z.id]+']');
 if(R()<.45&&cells0[P.id]!=='휴무'){const r=await ca('adm_pmCreate',{posterId:P.id,date:d,kind:'주간',time:'',campId:P.c,route:c1+pk(['',' (D1)']),area:'',qty:'',top:'',price:'1100',pay:'',useId:'',desc:'',secret:'',mode:'confirm',toId:Z.id,memo:''});log.push('품앗이 '+(r.ok||r.msg));if(r.ok)job=r.id}
 // 보고
 for(const p of [P,X,Z]){if(R()<.3&&p!==P)continue;const g=await raw('api_eodGet',[T[p.id]]);if(!g.ok){prob.push('보고 화면 '+g.msg);continue}if(g.none)continue;const cs=g.work.codes.slice().sort(()=>R()-.5).slice(0,1+(R()*3|0));
  const r=await raw('api_eodSave',[T[p.id],{date:g.date,qty:200,ver:g.report?g.report.ver:'',items:cs.map(x=>({kind:'물량조율',route:x}))}]);log.push('보고 '+p.name+' '+g.work.routes+' ← '+cs+' '+(r.ok||r.msg));if(!r.ok&&!/노선이 없어/.test(r.msg))prob.push('보고 '+r.msg)}
 clk(d+'T20:05:00');const tk=await ev("(function(){try{return eodAdjAutoTick_()}catch(e){return {err:String(e.stack||e)}}})()");log.push('자동 '+JSON.stringify(tk));if(tk.err)prob.push('자동 오류 '+tk.err.slice(0,200));
 const day=async()=>{const r=await ca('adm_eodDay',d);if(!r.items){console.log(d,r);process.exit(1)}return r.items.filter(x=>[P.id,X.id,Z.id].includes(x.driverId)&&x.kind==='물량조율')};
 let it=await day();const isA=await issOf([P.id,X.id,Z.id],d);
 for(const x of it){log.push('   줄 '+x.name+' '+x.route+' '+x.status+' '+(x.auto||''));if(x.status==='승인'){okn++;const i=isA.find(q=>q.id===x.issueId);if(!i)prob.push('승인인데 이슈 없음 '+x.route);else if(/\d{3}/.test(i.cut)&&!require('util').inspect(i.cut).includes(x.route.slice(0,3)))prob.push('다른 노선 이슈 '+x.route+' '+i.cut)}else{const w=String(x.auto).replace(/\d+[A-Z]*|"[^"]*"/g,'#').slice(0,70);why[w]=(why[w]||0)+1;if(!x.auto)prob.push('처리 안 됨 '+x.route);if(/멈춤|undefined|null|TypeError/.test(x.auto))prob.push('이상한 이유 '+x.auto)}}
 for(const i of isA)log.push('   이슈 '+i.driverId+' '+[i.result,i.cut,i.kind,i.pm||''].join(' · '));
 for(const p of [P,X,Z]){const c=await cell(p.id,d);log.push('   칸 '+p.name+' '+c)}
 // 무작위 처리
 for(let k=0;k<(R()*4|0);k++){it=await day();const I=await issOf([P.id,X.id,Z.id],d);const x=R();if(x<.4&&it.length){const y=pk(it),act=pk(['no','undo']);const r=await ca('adm_eodAdjSet',y.id,act);log.push(act+' '+y.route+' '+(r.ok||r.msg))}else if(x<.7&&I.length){const y=pk(I);const r=await ca('adm_schIssueDel',y.id);log.push('이슈지움 '+y.cut+' '+(r.ok||r.msg));}
  else{const y=pk(it.concat([null]));if(y&&(y.status==='대기'||y.issueGone)){const r=await ca('adm_schIssueSave',{driverId:y.driverId,date:d,end:d,result:'물량조율',cut:y.route+' (D1)',kind:'물량조율',reason:'손',force:true,eodItem:y.id});log.push('손 등록 '+y.name+' '+y.route+' '+(r.ok||r.msg||JSON.stringify(r).slice(0,100)));}}
  await ev('eodAdjAutoTick_()')}
 it=await day();const I2=(await issOf([P.id,X.id,Z.id],d)).map(q=>q.id);for(const x of it)if(x.status==='승인'&&!!x.issueGone===I2.includes(x.issueId))prob.push('이슈 지워짐 표시 틀림');
 const un=[...I2.map(i=>['i',i])];if(job)un.push(['j',job]);un.sort(()=>R()-.5);
 for(const [t,i] of un){const r=t==='i'?await ca('adm_schIssueDel',i):await ca('adm_pmAction',i,'cancel','');log.push((t==='i'?'이슈지움 ':'품앗이취소 ')+(r.ok||r.msg))}
 for(const p of [P,X,Z]){const c=await cell(p.id,d);if(c!==cells0[p.id])prob.push('칸 '+p.name+' '+cells0[p.id]+' → '+c)}
 n++;if(process.env.WHY&&log.some(x=>x.includes(process.env.WHY)))console.log('?',log.join('\n   '));if(prob.length){bad++;if(bad<=5)console.log('■',prob.join(' ; '),'\n   '+log.join('\n   '))}}
console.log('n',n,'bad',bad,'자동등록',okn,JSON.stringify(why));process.exit()})().catch(e=>{console.log(e);process.exit(1)});
