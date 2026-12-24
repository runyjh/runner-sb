// 담당 노선이 여러 글자(527ABCD)인 기사가 한 노선씩 나눠 맡기고 빼는 판. 이슈 · 품앗이 · 다른 기사 칸을 마구 섞어 등록하고 지운 뒤 처음 칸과 같은지: ENG=<빌드 폴더> node sbtest/sim-issue-pm.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev}=H;await ca('adm_schWeek','2026-12-27');
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)&&o.driverType!=='백업'}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
const nk={},keepD=[];for(const d of drv){const k=d.c+d.b.slice(0,3);if(nk[k]){await ev("writeFields_(SH.DRIVERS,findRow_(SH.DRIVERS,'id','"+d.id+"'),{baseRoute:'백업',driverType:'백업'}),1");continue}nk[k]=1;d.b=d.b.slice(0,3)+'ABCD';await ev("writeFields_(SH.DRIVERS,findRow_(SH.DRIVERS,'id','"+d.id+"'),{baseRoute:'"+d.b+"'}),1");keepD.push(d)}drv.length=0;drv.push(...keepD);
const by={};drv.forEach(d=>(by[d.c]=by[d.c]||[]).push(d));const camps=Object.keys(by).filter(c=>by[c].length>=4);
const day=(n)=>new Date(Date.UTC(2026,11,26+n)).toISOString().slice(0,10);
const cells=(ids,d)=>ev("(function(){var o={};"+JSON.stringify(ids)+".forEach(function(i){var c=schCellsOf_(i,"+JSON.stringify(d)+");o[i]="+JSON.stringify(d)+".map(function(x){return c[x]||''}).join(' | ')});return o})()");
const setc=async(id,dt,v)=>{const o=(await ev("schCellsOf_('"+id+"',['"+dt+"'])"))[dt]||'';if(o===v)return;const r=await ca('adm_schSave',[{row:id,date:dt,value:v,old:o}]);return r};
let n=0,bad=0,sk={};const t0=Date.now();
while(Date.now()-t0<(+process.argv[3]||50)*1000){const T=by[pk(camps)].slice().sort(()=>R()-.5),[P,X,Z,W]=T,D=[day(n%7),day(n%7+1)];const ids=[P.id,X.id,Z.id,'PM'+Z.id,'PM'+X.id,'PM'+W.id];const log=[];
 // 준비: 이슈 다 지우고 칸 채움
 const two=P.b+String.fromCharCode(P.b.charCodeAt(3)+1);
 for(const i of await ev("schIssues_().filter(function(x){return "+JSON.stringify([P.id,X.id,Z.id,W.id])+".indexOf(x.driverId)>=0}).map(function(x){return x.id})"))await ca('adm_schIssueDel',i);
 for(const d of D){await setc(P.id,d,P.b);await setc(X.id,d,'휴무');await setc(Z.id,d,'휴무');await setc(W.id,d,W.b)}
 for(const i of await ev("schIssues_().filter(function(x){return "+JSON.stringify([P.id,X.id,Z.id,W.id])+".indexOf(x.driverId)>=0}).map(function(x){return x.id})"))await ca('adm_schIssueDel',i);
 const a=await cells(ids,D);const iss=[],job=[];let wv=W.b;const free={};D.forEach(d=>free[d]=['A','B','C','D'].flatMap(l=>['D1','D2'].map(r=>l+r)));
 // OV=1: 회전 하나만 남은 노선도 나눠 맡기고, 뺀 회전이 맡긴 회전과 겹치기도 함 · OLD=1: 넣은 글자를 안 적어 둔 예전 이슈 섞기
 const OV=process.env.OV,OLD=process.env.OLD;
 const take=(ds,cut)=>{const any=OV&&cut===1&&R()<.4,q=R()<(OV?.4:.6)?'':pk(['D1','D2']),ok=(l,rs)=>any||ds.every(d=>rs.every(r=>free[d].includes(l+r)));const ls=['A','B','C','D'].filter(l=>ok(l,OV&&q?[q]:['D1','D2']));if(!ls.length)return '';const n=1+(R()*2|0),p=ls.sort(()=>R()-.5).slice(0,n).sort();if(!any)ds.forEach(d=>{free[d]=free[d].filter(x=>!(p.includes(x[0])&&(!q||x.slice(1)===q)))});return P.b.slice(0,3)+p.join('')+(q?' ('+q+')':'')};
 for(let k=0;k<2+(R()*4|0);k++){const x=R(),d=pk(D);
  if(x<.4){const res=pk(['물량조율','물량조율','노쇼','병가']),sub=pk(['','업체백업']),q=pk(['D1','D2']);const e0=R()<.6?d:D[1],ct=res==='물량조율'?take(D.filter(x=>x>=d&&x<=e0),1):'';if(res==='물량조율'&&!ct)continue;const o={driverId:P.id,date:d,end:e0,result:res,cut:ct,kind:'차량고장',reason:'시험'+k,sub,subWho:sub?X.id:'',qty:'',force:true};const r=await ca('adm_schIssueSave',o);log.push('이슈 '+[d,o.end,res,o.cut,sub].join()+' '+(r.ok||r.msg));if(OLD&&r.ok&&R()<.5){await ev("(function(){var sh=schIssueSheet_(),x=schIssues_().filter(function(y){return y.id==='"+(r.issue||{}).id+"'})[0];if(x&&x.orig&&x.orig['@sub']){delete x.orig['@sub'].put;issWriteRow_(sh,x)}return 1})()");log.push('  (예전 이슈로)')}}
  else if(x<.75){const rt=take([d]);if(!rt)continue;const r=await ca('adm_pmCreate',{posterId:P.id,date:d,kind:'주간',time:'',campId:P.c,route:rt,area:'',qty:'',top:'',price:'1100',pay:'',useId:'',desc:'',secret:'',mode:'confirm',toId:pk([Z,W,X]).id,memo:''});log.push('품앗이 '+d+' '+rt+' '+(r.ok||r.msg));if(r.ok)job.push(r.id)}
  else if(x<.87){const L=(await ev("schIssues_().filter(function(x){return x.driverId==='"+P.id+"'&&x.reason}).map(function(x){return {id:x.id,date:x.date,end:x.end||x.date,result:x.result,cut:x.cut,sub:x.sub,subWho:x.subWho,kind:x.kind}})"));if(!L.length)continue;
   const I=pk(L),y=R(),o={id:I.id,driverId:P.id,date:I.date,end:I.end,result:I.result,cut:I.cut,kind:I.kind,reason:'고침'+k,sub:I.sub,subWho:I.sub?X.id:'',qty:'',force:true};
   if(y<.35&&I.result==='물량조율'){const c=take(D.filter(z=>z>=I.date&&z<=I.end),1);if(c)o.cut=c}else if(y<.55){o.sub=o.sub?'':'업체백업';o.subWho=o.sub?X.id:''}else if(y<.7&&I.result!=='물량조율')o.result=o.result==='병가'?'노쇼':'병가';else if(y<.8)o.end=o.date;
   const r=await ca('adm_schIssueSave',o);log.push('이슈고침 '+o.date+'~'+o.end+' '+o.result+' '+o.cut+' '+o.sub+' '+(r.ok||r.msg))}
  else if(x<.94&&job.length){const i=job.splice(R()*job.length|0,1)[0];const r=await ca('adm_pmAction',i,'cancel','');log.push('중간취소 '+(r.ok||r.msg))}
  else{wv=wv==='휴무'?W.b:'휴무';await setc(W.id,d,wv);log.push('다른기사 '+d+' '+wv)}
  const c=await cells([P.id,X.id],D);log.push('     '+c[P.id]+' // '+c[X.id])}
 const IL=await ev("schIssues_().filter(function(x){return x.driverId==='"+P.id+"'}).map(function(x){return x.id})");
 const un=[...IL.map(i=>['i',i]),...job.map(i=>['j',i])].sort(()=>R()-.5);
 for(const [t,i] of un){const r=t==='i'?await ca('adm_schIssueDel',i):await ca('adm_pmAction',i,'cancel','');const c=await cells([P.id,X.id],D);log.push((t==='i'?'이슈지움 ':'품앗이취소 ')+(r.ok||r.msg)+'  '+c[P.id]+' // '+c[X.id])}
 const b=await cells(ids,D);n++;const df=ids.filter(i=>a[i]!==b[i]);const lf=await ev("schIssues_().filter(function(x){return x.driverId==='"+P.id+"'&&x.date<='"+D[1]+"'&&(x.end||x.date)>='"+D[0]+"'}).map(function(x){return x.date+'~'+(x.end||x.date)+' '+x.result+x.cut+'/'+x.reason})");if(lf.length&&!df.length){df.push(P.id);log.push('남은 이슈 '+lf.join(', '))}if(df.length){bad++;if(bad<=6)console.log('■',P.b,df.map(i=>(i===P.id?'맡긴':i===X.id?'대체':'받은')+' '+a[i]+' → '+b[i]).join(' ; '),'\n   '+log.join('\n   '))}}
console.log('n',n,'bad',bad);process.exit()})();
