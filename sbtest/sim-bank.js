// 통장 올리기 무작위: 한 번에 올린 것 = 날짜로 나눠(겹치게 · 순서 바꿔) 올린 것 = 두 번 올린 것 · 지우면 처음
(async()=>{process.env.KNAME='1';const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];const end=Date.now()+(+process.argv[3]||45)*1000;let n=0,bad=0;
const H=await make(),{ca,ev,snap,diff,KD}=H;KD.__setClock(()=>Date.parse('2026-12-24T10:00:00+09:00'));
const nets=await ev("stlResult_('2026-11',false).summary.drivers.map(function(d){return {n:d.name,net:d.net}})"),dep=await ev("(function(){var c=stlResult_('2026-11',false).summary.company;return Math.round(c.supplyCp*1.1-(c.lossCp||0))})()");
const TB=['stl_bankrows','stl_bankrules','stl_pay','stl_fund','stl_expense'];const get=async()=>{const o={};for(const t of TB)o[t]=(await ev("stlRead_('"+t+"').map(function(x){var y=Object.assign({},x);delete y._row;delete y.at;return y})")).map(x=>JSON.stringify(x)).sort();return o};
const wipe=async()=>{await ev("(function(){"+TB.map(t=>"stlWriteAll_('"+t+"',"+JSON.stringify(B0[t].map(x=>JSON.parse(x)))+")").join(';')+";return 1})()")};const B0=await get();
const cmp=(a,b,w,x)=>{for(const t of TB){const A=a[t].filter(z=>!b[t].includes(z)),B=b[t].filter(z=>!a[t].includes(z));if(A.length||B.length||a[t].length!==b[t].length){bad++;if(bad<8)console.log('다름',w,t,a[t].length,b[t].length,A.slice(0,2),B.slice(0,2),x||'')}}};
while(Date.now()<end&&bad<8){n++;const rows=[];const D=()=>'2026-'+pk(['11-28','11-30','12-01','12-05','12-10','12-15','12-20']);
 for(let i=0;i<25;i++){const d=pk(nets.slice(0,60)),k=R();rows.push({acct:pk(['3333-01-1234567','1002-59*-******']),date:D(),time:pk(['10:00:00','11:11:11','']),io:'출금',amt:0,bal:'1000',memo:'',kind:''});const r=rows[rows.length-1];
  if(k<.4){r.memo=d.n+pk(['','(개인용달)']);r.amt=d.net+pk([0,0,500,-5000])}else if(k<.55){r.io='입금';r.memo='쿠팡로지스틱스';r.amt=pk([dep,Math.round(dep/2)])}else{r.memo=pk(['원천세 11월','임대료 [본점]','주유소 SK에너지','이름모름 12','세무사 김','통장이자','지로 1','[가]회비']);r.amt=pk([1000,55000,330000]);if(/이자/.test(r.memo))r.io='입금'}}
 rows.push({...rows[0]});rows.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const fix={};const up=async rs=>{const p=await ca('adm_bankPreview',{rows:rs,bank:'카카오'});if(!p.ok)return console.log('미리',p.msg);p.rows.forEach(r=>{if(r.status==='확인'||r.status==='미분류'){const f=fix[r.memo];if(f){r.cat=f;r.status='확인됨'}}});const s=await ca('adm_bankSave',{rows:p.rows,opt:{learn:true,payCheck:true,deposit:true,expense:true,bankName:'운영'}});if(!s.ok){bad++;console.log('저장',s.msg)}return s};
 rows.forEach(r=>{if(R()<.4)fix[r.memo]=pk(['운영비','사업 무관','협회비','유류비','세무·회계'])});
 await up(rows);const A=await get();await up(rows);cmp(A,await get(),'두 번');
 await wipe();const ds=[...new Set(rows.map(r=>r.date))].sort();const c=pk(ds);let P=[rows.filter(r=>r.date<=c),rows.filter(r=>r.date>=c)];if(R()<.5)P.reverse();for(const q of P)if(q.length)await up(q);cmp(A,await get(),'나눠서 '+c);
 await wipe();cmp(B0,await get(),'지움')}
console.log('판',n,'bad',bad);process.exit(0)})();
