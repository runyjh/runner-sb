// 정산 무작위 시험: 품앗이(나누기 · 협업 · 미수행) · 사용 기록 · 가감 · 가불 · 용차 · 일시단가를 넣었다 되돌리며
//  ① 건수 합계 = 쿠팡 건수 ② 줄 합계 = 지급 ③ 하루별 · 노선별 · 기사별 합계 일치 ④ 모두 되돌리면 처음과 같음 · ENG=<빌드> node sbtest/sim-stl.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,raw,KD}=H;
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const T00=Date.now();KD.__setClock(()=>Date.parse('2026-11-12T10:00:00+09:00')+Date.now()-T00);/* 시계를 멈추면 캐시 버전(시각+글자 3개)이 우연히 겹쳐 옛 품앗이 자료를 봄 — 실제 서버에는 없는 일 */const M='2026-11',end=Date.now()+(+process.argv[3]||50)*1000;
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId,cn:o.schCamp,login:o.loginId}})"),by={};drv.forEach(d=>by[d.id]=d);
const RW=await ev("stlReadMonth_('stl_raw','"+M+"').map(function(o){return STL_RAW_IN.map(function(k){return o[k]})})"),LS=await ev("stlReadMonth_('stl_loss','"+M+"').map(function(o){return STL_LOSS_IN.map(function(k){return o[k]})})"),KI=await ev("STL_RAW_IN"),ix=k=>KI.indexOf(k);
const lg=s=>String(s).replace(/@.*/,'').toLowerCase();
// 사용일마다 배송 줄이 있는 기사만
const has=new Set(RW.map(r=>lg(r[ix('cid')])+'|'+r[ix('date')]));let bad=0,n=0,rnd=0;const say=(...a)=>{bad++;if(bad<=12)console.log('문제',...a)};
const imp=async(rows)=>{const r=await ca('adm_stlImport',{month:M,round:1,file:'x',raw:rows,loss:LS});if(!r.ok)say('import',r.msg)};
const VOL=/^(at|ver|took|sig|calcAt|cached|stamp|jobId|_row|now|ms|lastAt|rounds|acts|file|hist|memo)$/;
const norm=o=>JSON.stringify(o,(k,v)=>VOL.test(k)?undefined:v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,q)=>(a[q]=v[q],a),{}):v);
const comp=()=>ev("(function(){var c=stlCompute_('"+M+"');return {tot:c.summary.total||c.summary.tot,d:c.summary.drivers,w:c.summary.warnings.map(function(w){return {k:w.key,i:w.items.slice().sort(),a:null,acts:w.acts}}),s:c.slips}})()");
const total=RW.filter(r=>r[0]==='배송').reduce((a,r)=>a+ +r[ix('qty')]+(+r[ix('ret')]||0),0);
const check=(C,log)=>{n++;const q=C.d.reduce((a,x)=>a+x.qty,0);if(q!==total)say('건수 합계',q,total,log);
 C.d.forEach(x=>{const s=C.s[x.id],L=s.lines,N=l=>l.reduce((a,b)=>a+b,0),v=x.ceo?x.ceoView:x;
  const daily=N(Object.values(s.daily).map(y=>y.amt)),dq=N(Object.values(s.daily).map(y=>y.qty)),rt=N(s.routes.map(y=>y.amt)),rq=N(s.routes.map(y=>y.qty)),wk=N(s.workers.map(y=>y.amt)),wq=N(s.workers.map(y=>y.qty));
  if(daily!==x.base+x.inc||rt!==daily||wk!==daily)say('금액 합계',x.name,x.base+x.inc,daily,rt,wk,log);if(dq!==x.qty||rq!==x.qty||wq!==x.qty)say('건수 나눔',x.name,x.qty,dq,rq,wq,log);
  const net=N(L.map(l=>l.side==='지급'?l.amt:-l.amt));if(net!==v.net)say('실입금',x.name,net,v.net,JSON.stringify(L.map(l=>[l.name,l.side,l.method,l.amt])),log);
  const yp=N(s.yong.filter(y=>y.whoId===x.id).map(y=>y.extra)),yc=N(s.yong.filter(y=>y.payerId===x.id).map(y=>y.cut));if(yp!==x.yongPay||yc!==x.yongCut)say('용차 합계',x.name,yp,x.yongPay,yc,x.yongCut,log);
  [x.qty,v.net,v.pay,x.profit].forEach(z=>{if(!Number.isFinite(z))say('숫자 아님',x.name,z,log)});if(!Number.isInteger(v.net))say('소수',x.name,v.net,log)})};
const B0=await comp();check(B0,'처음');
while(Date.now()<end&&bad<12){rnd++;const undo=[],log=[];let rows=RW;const T={},T0={};for(const t of ['usage','tmp','adjust','advance','yongcha','leave'])T0[t]=(await ca('adm_stlTable',t,M)).rows||[];
 const tab=async(t,row)=>{T[t]=T0[t];const x=await ca('adm_stlTable',t,M);const r=await ca('adm_stlTableSave',t,M,(x.rows||[]).concat([row]),x.seen||null);log.push(t+' '+JSON.stringify(row).slice(0,110)+(r.ok?'':' ✗'+r.msg));return r};
 const k=2+(R()*6|0);
 for(let i=0;i<k;i++){const P=pk(drv),day='2026-11-'+String(13+(R()*12|0)).padStart(2,'0');const mine=drv.filter(z=>z.c===P.c&&z.id!==P.id);const Z=pk(mine),Y=pk(mine),w=R();
  if(w<.5){if(!has.has(lg(P.login)+'|'+day))continue;
   const give=R()<.5,multi=R()<.5;const c=await ca('adm_pmCreate',{posterId:P.id,date:day,kind:'야간',time:'',campId:P.c,route:P.b,area:'',qty:'',top:'',price:pk(['','1100','900','1500']),pay:'',useId:give?'주는 기사 아이디':'',desc:'',secret:'',mode:multi?'open':'confirm',toId:multi?'':Z.id,okLow:true,force:true});
   if(!c.ok){log.push('✗품앗이 '+c.msg);continue}
   undo.push(async()=>{if(multi){const G=await ca('adm_pmSplitGet',c.id);const z=await ca('adm_pmSplitSave',c.id,[],G.ver);if(!z.ok)log.push('나누기 비우기✗ '+z.msg)}const r=await ca('adm_pmAction',c.id,'cancel','');if(!r.ok)log.push('취소✗ '+r.msg)});let jobs=[c.id],got=[[Z,give]];
   if(multi){const G=await ca('adm_pmSplitGet',c.id);if(!G.ok){log.push('✗나누기창 '+G.msg);continue}const plan=[];G.codes.forEach(q=>G.units[q].forEach((r,ri)=>plan.push({code:q,rot:r,driverId:(ri?Y:Z).id,useId:give?'주는 기사 아이디':'받는 기사 아이디'})));
    const s=await ca('adm_pmSplitSave',c.id,plan,G.ver);if(!s.ok){log.push('✗나누기 '+s.msg);continue}got=[[Z,give],[Y,give]];jobs=(await ev("pmData_().jobs.filter(function(j){return j.parentId==='"+c.id+"'&&j.status===PST.DONE}).map(function(j){return j.id})"))}
   log.push('품앗이 '+day+' '+P.name+' '+P.b+'→'+got.map(g=>g[0].name)+(give?' (맡긴ID)':'')+(multi?' 나눔':''));
   if(!give){let f=0;rows=rows.map(r=>{if(lg(r[ix('cid')])===lg(P.login)&&r[ix('date')]===day){const x=r.slice();x[ix('cid')]=(multi&&(f++%2)?Y:Z).login;return x}return r});
     // 나눔: 줄 하나를 두 기사 아이디 줄로 쪼갬
     if(multi){const o=[];rows.forEach(r=>{if(lg(r[ix('cid')])===lg(Z.login)&&r[ix('date')]===day&&r[ix('route')]===P.b){const a=r.slice(),b=r.slice(),q=+r[ix('qty')],h=q/3|0;[[a,q-h],[b,h]].forEach(([x,v])=>{x[ix('qty')]=v;x[11]=v*x[9];x[12]=v*x[10];x[13]=x[11]+x[12]});b[ix('cid')]=Y.login;o.push(a,b)}else o.push(r)});rows=o}}
   if(!multi&&R()<.35){const h=pk(mine.filter(z=>z.id!==Z.id));const L=[{id:h.id,sh:R()<.6}];const r=await ca('adm_pmCollab',jobs[0],L,await ev("(function(){var j=pmData_().jobs.filter(function(j){return j.id==='"+jobs[0]+"'})[0];return typeof pmCollabVer_==='function'?pmCollabVer_(j):''})()"));log.push('협업 '+h.name+(r.ok?'':' ✗'+r.msg))}
   if(R()<.3){const r=await ca('adm_pmNopaySet',pk(jobs),{act:'set',d:pk(['0','500','1300']),p:pk(['','0','700']),m:'x'});log.push('미수행'+(r.ok?'':' ✗'+r.msg))}
   if(R()<.3){log.push('노선 줄에 취소 줄');const s=rows.find(r=>r[ix('route')]===P.b&&r[ix('date')]===day);if(s){const m=s.slice(),q=+(R()*20|0);m[ix('qty')]=0;m[ix('ret')]=-0;rows=rows.concat([m])}}
  }else if(w<.62)await tab('usage',{cid:P.login,name:Z.name,driverId:Z.id,from:day,to:day,settle:pk(['','명의자'])});
  else if(w<.7)await tab('tmp',{name:P.name,driverId:P.id,from:day,to:day,price:'1777',routes:pk(['',P.b])});
  else if(w<.78)await tab('adjust',{name:P.name,acct:P.login,item:pk(['기타공제','가불금 상환','없는항목']),amt:String(pk([1000,-5000,33333]))});
  else if(w<.84)await tab('advance',{name:P.name,acct:P.login,date:day,amt:'100000',due:'2026-12-10',paid:pk(['','30000'])});
  else if(w<.95)await tab('yongcha',{date:day,who:Z.name,whoId:Z.login,route:pk([P.b,Z.b,'',Z.b+','+P.b]),qty:pk(['','10','37']),price:pk(['','1000','1250']),mode:pk(['','건당','금액']),payer:pk(['',P.name]),payerId:P.login,gain:pk(['','러너 몫','수행자 지급'])});
  else await tab('leave',{name:P.name,acct:P.login,month:pk(['2026-10','2026-11']),amt:'500000'});
 }
 if(rows!==RW)await imp(rows);
 let C=await comp();if(rows!==RW||1)check(C,log.join(' / '));
 // 나눈 건수 넣기
 for(const w of C.w.filter(w=>w.k==='pmSplit'))for(const a of (w.acts||[]))if(a&&a.pms){const q=a.pms.total,L=a.pms.list;let left=q;const li=L.map((x,i)=>{const v=i===L.length-1?left:(R()*(left+1)|0);left-=v;return {driverId:x.driverId,qty:String(v)}});const r=await ca('adm_stlPmSplitQty',M,{cid:a.pms.cid,date:a.pms.date,route:a.pms.route,sig:a.pms.sig},li);log.push('건수 '+li.map(x=>x.qty)+(r.ok?'':' ✗'+r.msg))}
 C=await comp();check(C,log.join(' / '));if(process.env.V)console.log(log.join('\n  '),JSON.stringify(C.w.map(w=>[w.k,w.i.length])));
 for(const u of undo.reverse())await u();for(const t in T){const x=await ca('adm_stlTable',t,M);const r=await ca('adm_stlTableSave',t,M,T[t],x.seen||null);if(!r.ok)say('되돌리기 ✗',t,r.msg)}
 if(rows!==RW)await imp(RW);
 const E=await comp();for(const x of B0.d){const y=E.d.find(z=>z.id===x.id);if(norm(x)!==norm(y))say('되돌린 뒤 다름',x.name,norm(x).slice(0,0),Object.keys(x).filter(k=>norm(x[k])!==norm((y||{})[k])).map(k=>k+':'+norm(x[k])+'→'+norm((y||{})[k])).join(),log.join(' / '))}if(E.d.length!==B0.d.length)say('명수',E.d.length,B0.d.length,log.join(' / '));
 if(norm(B0.w)!==norm(E.w))say('경고 다름',B0.w.filter(a=>!E.w.some(b=>norm(a)===norm(b))).map(a=>a.k),E.w.filter(a=>!B0.w.some(b=>norm(a)===norm(b))).map(a=>a.k+norm(a.i).slice(0,200)),log.join(' / '));
}
console.log('판',rnd,'계산',n,'bad',bad);process.exit(0)})();
