// 직원 급여 무작위 시험: 저장 · 확정 · 지급 완료 · 풀기 · 이체 파일 · 직원 탭 고치기를 섞어 하며 따로 적은 장부와 견줌 (목록 · 손익 인건비 · 계좌별 실지급) · ENG=<빌드> node sbtest/sim-pay.js <씨앗> <초>
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,KD}=H;
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
let clk=Date.parse('2026-12-24T10:00:00+09:00');KD.__setClock(()=>clk);const end=Date.now()+(+process.argv[3]||40)*1000,MS=['2026-10','2026-11','2026-12'];
const NUM=['base','free','pension','health','care','employ','incTax','locTax','other'],DED=NUM.slice(2),sum=(x,k)=>k.reduce((a,q)=>a+(+x[q]||0),0),net=x=>x.base+x.free-sum(x,DED);
let bad=0,n=0,ok=0;const st={},say=(...a)=>{bad++;if(bad<=10)console.log('문제',...a)};
const B={};MS.forEach(m=>B[m]={});let S=[],hist=[];
const nm=['가나다','라마바','사아 자','차카타','파하가'];
const act=(s,m)=>(!s.from||s.from<=m)&&(!s.to||s.to>=m);
const saveS=async(L)=>{const x=await ca('adm_stlTable','staff',MS[2]);const id={};(x.rows||[]).forEach(r=>id[r.name]=r._row);return ca('adm_stlTableSave','staff',MS[2],L.map(s=>Object.assign({},s,id[s.name]!=null?{_row:id[s.name]}:{})),x.seen||null)};
const wht=p=>{const i=Math.floor(p*.03/10)*10;return i+Math.floor(i*.1/10)*10};
const check=async()=>{for(const m of MS){n++;const L=await ca('adm_payList',m);if(!L.ok){say(L.msg);continue}
 const own=Object.keys(B[m]).length>0;if(L.saved!==own)say('저장 표시',m,L.saved,own,hist.slice(-4));
 if(own){const want=Object.values(B[m]);want.forEach(w=>{const g=L.rows.find(r=>r.name===w.name);if(!g)return say('줄 없음',m,w.name,hist.slice(-4));NUM.forEach(k=>{if(g[k]!==w[k])say('금액',m,w.name,k,w[k],g[k],hist.slice(-4))});if(g.status!==w.status||g.paidAt!==w.paidAt||!!g.filed!==!!w.filed||g.net!==net(w))say('상태',m,w.name,[g.status,g.paidAt,g.filed,g.net],[w.status,w.paidAt,w.filed,net(w)],hist.slice(-4))});
  const names=new Set([...want.map(w=>w.name),...S.filter(s=>act(s,m)).map(s=>s.name)]);if(L.rows.length!==names.size)say('줄 수',m,L.rows.length,names.size,hist.slice(-4))}
 let gross=0,nt=0,w=0;const per={};Object.values(B[m]).forEach(x=>{if(NUM.every(k=>!x[k]))return;gross+=x.base+x.free;nt+=net(x);w+=x.incTax+x.locTax;per[x.name]=net(x)});
 S.forEach(s=>{if(!+s.pay||!act(s,m)||B[m][s.name])return;gross+=+s.pay;nt+=+s.pay-wht(+s.pay);w+=wht(+s.pay);per[s.name]=+s.pay-wht(+s.pay)});
 const p=await ev("(function(){var p=stlPnl_('"+m+"',null);return {s:p.staff,n:p.staffNet,w:p.staffWht,a:stlStaffAccts_('"+m+"',p).map(function(x){return [x.name,x.net]})}})()");
 if(p.s!==gross||p.n!==nt||p.w!==w)say('손익',m,[p.s,p.n,p.w],[gross,nt,w],hist.slice(-4));
 const a=JSON.stringify(p.a.sort()),b=JSON.stringify(Object.entries(per).sort());if(a!==b)say('계좌별',m,a,b,hist.slice(-4))}};
await saveS([]);await check();
while(Date.now()<end&&bad<10){clk+=60000*(1+R()*50|0);const m=pk(MS),w=R();let r,d;const L=await ca('adm_payList',m),snap=JSON.stringify([B,S]);const stale=R()<.12;let stamp=L.stamp;
 if(w<.25){d='직원';const N=S.map(x=>({...x}));const z=R();if(z<.5&&N.length<5){const f=nm.filter(q=>!N.some(x=>x.name===q));N.push({name:pk(f),kind:pk(['','3.3%','근로소득']),pay:String(pk([0,2000000,2512340,900005])),bank:'국민은행',account:'1234',from:pk(['','2026-11']),to:pk(['','','2026-11'])})}else if(N.length){const i=R()*N.length|0;if(z<.7){N[i].pay=String(pk([0,1500000,3000000]))}else if(z<.85)N[i].to=pk(['','2026-10','2026-11']);else N.splice(i,1)}
  r=await saveS(N);if(r.ok)S=N;else{const gone=S.filter(s=>!N.some(q=>q.name===s.name)&&MS.some(q=>B[q][s.name]));if(!gone.length&&!/보다 빠릅니다/.test(r.msg))say('직원 저장 거절',r.msg)}if(r.ok&&stale){r=await ca('adm_paySave',m,L.rows.length?L.rows:[{name:'가',base:1}],'작성',stamp);if(r.ok&&L.stamp!==(await ca('adm_payList',m)).stamp&&0)say('?')
    if(r.ok){const L2=await ca('adm_payList',m);(L.rows.length?L.rows:[{name:'가',base:1}]).forEach(x=>{const o={name:x.name};NUM.forEach(k=>o[k]=+x[k]||0);B[m][x.name]={...o,status:'작성',paidAt:'',filed:(B[m][x.name]||{}).filed}})}}}
 else if(w<.65){const st1=R()<.5?'확정':'작성';let rows=L.rows.map(x=>({...x}));if(R()<.4)rows=rows.filter(()=>R()<.6);rows=rows.filter(x=>x.status!=='지급완료'||R()<.1);
  rows.forEach(x=>{if(R()<.5)x[pk(NUM)]=pk([0,10000,'12,340',2000000,'-5000',''])});if(!rows.length)continue;d=st1+rows.length;
  const paid=rows.some(x=>(B[m][x.name]||{}).status==='지급완료');const val=rows.map(x=>{const o={name:x.name};NUM.forEach(k=>o[k]=Math.round(+String(x[k]||0).replace(/,/g,''))||0);return o});
  const neg=val.some(x=>x.base<0||x.free<0),zero=st1==='확정'&&val.some(x=>net(x)<0||(x.base+x.free>0&&!(net(x)>0)));if(stale)stamp+='x';
  r=await ca('adm_paySave',m,rows,st1,stamp);const want=!paid&&!neg&&!zero&&!stale;if(r.ok!==want)say('저장 결과',r.ok,r.msg,{paid,neg,zero,stale});
  if(r.ok)val.forEach(x=>B[m][x.name]={...x,status:st1,paidAt:'',filed:(B[m][x.name]||{}).filed})}
 else if(w<.85){const on=R()<.6,all=Object.values(B[m]),names=all.filter(()=>R()<.6).map(x=>x.name),dt=pk(['','2026-12-10']);if(stale)stamp+='x';d=(on?'지급':'풀기')+names;
  r=await ca('adm_payPaid',m,names,on,dt,stamp);const P=all.filter(x=>names.length?names.includes(x.name):true),todo=P.filter(x=>on?x.status!=='지급완료':x.status==='지급완료');const want=!stale&&!(on&&!names.length)&&!(on&&P.some(x=>x.status==='작성'))&&todo.length>0;if(r.ok!==want)say('지급 결과',r.ok,r.msg,want);
  if(r.ok)todo.forEach(x=>{x.status=on?'지급완료':'확정';x.paidAt=on?dt||new Date(clk+324e5).toISOString().slice(0,10):''})}
 else{const all=Object.values(B[m]),names=all.filter(()=>R()<.6).map(x=>x.name);if(stale)stamp+='x';d='파일'+names;r=await ca('adm_payFileMark',m,names,stamp);const want=!stale&&names.length>0&&names.every(q=>B[m][q].status==='확정');if(r.ok!==want)say('파일 결과',r.ok,r.msg,want);if(r.ok)names.forEach(q=>B[m][q].filed=1)}
 hist.push(m+' '+d+(r&&r.ok?'':' ✗'));if(r&&r.ok)ok++;st[w<.25?'직원':w<.65?'저장':w<.85?'지급':'파일']=(st[w<.25?'직원':w<.65?'저장':w<.85?'지급':'파일']||0)+1;await check()}
console.log('확인',n,'성공',ok,JSON.stringify(st),'bad',bad);process.exit(0)})();
