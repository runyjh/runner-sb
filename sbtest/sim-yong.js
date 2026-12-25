// 용차 칸 ↔ 정산 「품앗이/용차 지정」 줄 무작위 시험: ENG=<빌드> node sbtest/sim-yong.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev}=H;await ca('adm_schWeek','2026-12-27');
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
await ev("(function(){stlAppend_('stl_vendors',[{name:'히어로시험',ids:'runhero1 runhero2',price:'900'},{name:'둘째업체',ids:'runsec1',price:'950'}]);stlBump_();return stlVendors_().list.map(function(v){return v.name})})()");
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)&&o.driverType!=='백업'}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
const by={};drv.forEach(d=>(by[d.c]=by[d.c]||[]).push(d));const camps=Object.keys(by).filter(c=>by[c].length>=5);
const day=(n)=>new Date(Date.UTC(2026,11,26+n)).toISOString().slice(0,10);let n=0,bad=0;const no={};const t0=Date.now();
while(Date.now()-t0<(+process.argv[3]||50)*1000){const T=by[pk(camps)].slice().sort(()=>R()-.5),[P,X,Z]=T,D=[day(n%9),day(n%9+1)],ids=[P.id,X.id,Z.id],log=[];const iss=[],job=[];
 const chk=async()=>{const r=await ev("(function(){var o={c:{},y:[]};"+JSON.stringify(ids)+".forEach(function(i){o.c[i]=schCellsOf_(i,"+JSON.stringify(D)+")});stlRead_('stl_yongcha').forEach(function(r){var m=str_(r.memo).match(/스케줄 자동 \\[([^\\]]+)\\]/);if(m&&"+JSON.stringify(ids)+".indexOf(m[1])>=0)o.y.push([m[1],stlYmd_(r.date),r.who,r.route,r.payerId])});return o})()");
  for(const i of ids)for(const d of D){const v=r.c[i][d]||'',m=v.match(/^용차\s+(히어로시험|둘째업체)/),sh=(v.match(/부담 ([^\]]+)/)||['',''])[1].split(',').filter(Boolean).length,want=m?(sh||(/청구없음/.test(v)?0:1)):0,L=r.y.filter(y=>y[0]===i&&y[1]===d);if(L.length!==want||(want&&L[0][2]!==m[1]))return i+' '+d+' 칸「'+v+'」 줄 '+JSON.stringify(L)}return ''};
 for(let k=0;k<9;k++){const x=R(),d=pk(D),W=pk([P,X,Z]);let r,s;
  if(x<.45){const v=pk(['용차 히어로시험','용차 둘째업체','용차 히어로시험 (runhero1)','용차 히어로시험 (청구없음)','용차','휴무',W.b,'출근','','용차 히어로시험','용차 히어로시험 (청구없음) ['+X.b+' · 부담 '+(X===W?Z:X).name+' 100, '+W.name+' 50]','용차 둘째업체 (청구없음) ['+Z.b+']','용차 둘째업체 (runsec1) (청구없음) ['+W.b+' · 부담 '+Z.name+' 70]']);const o=(await ev("schCellsOf_('"+W.id+"',['"+d+"'])"))[d]||'';r=await ca('adm_schSave',[{row:W.id,date:d,value:v,old:o}]);s='칸 '+W.id+' '+d+' '+v}
  else if(x<.65){const res=pk(['병가','노쇼','물량조율']),sub=pk(['','업체백업','용차']);r=await ca('adm_schIssueSave',{driverId:W.id,date:d,end:pk(D),result:res,cut:res==='물량조율'?W.b+' (D1)':'',kind:'차량고장',reason:'시험'+k,sub,subWho:sub==='업체백업'?X.id:sub?'히어로시험':'',qty:'',force:true});s='이슈 '+W.id+' '+d+res+sub}
  else if(x<.8){const L=await ev("schIssues_().filter(function(x){return "+JSON.stringify(ids)+".indexOf(x.driverId)>=0}).map(function(x){return x.id})");if(!L.length)continue;r=await ca('adm_schIssueDel',pk(L));s='이슈지움'}
  else if(x<.9){r=await ca('adm_pmCreate',{posterId:W.id,date:d,kind:'주간',time:'',campId:W.c,route:W.b,area:'',qty:'',top:'',price:'1100',pay:'',useId:'',desc:'',secret:'',mode:'confirm',toId:pk([P,X,Z].filter(z=>z!==W)).id,memo:''});if(r.ok)job.push(r.id);s='품앗이 '+W.id+' '+d}
  else{if(!job.length)continue;r=await ca('adm_pmAction',pk(job),'cancel','');s='품앗이취소'}
  if(!r.ok)no[r.msg]=(no[r.msg]||0)+1;log.push(s+' '+(r.ok?'O'+(r.yong?JSON.stringify(r.yong):''):'X'+r.msg));const e=await chk();if(e){bad++;if(bad<=6)console.log('■',e,'\n   '+log.join('\n   '));for(const i of ids)for(const d of D){const o=(await ev("schCellsOf_('"+i+"',['"+d+"'])"))[d]||'';await ca('adm_schSave',[{row:i,date:d,value:'',old:o}])}break}}
 n++;for(const j of job)await ca('adm_pmAction',j,'cancel','')}
console.log('n',n,'bad',bad,JSON.stringify(no).slice(0,600));process.exit()})();
