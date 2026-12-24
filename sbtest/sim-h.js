const fs=require('fs'),T=__dirname+'/';const { makeFakeDb } = require(T+'fake-db.js');process.chdir(T);
module.exports=async function(){const fdb=makeFakeDb({lag:0}),D=fdb.DB;const L0=console.log;console.log=()=>{};{const {seed}=require(T+'seed-big.js');fdb.seed(seed.S)}console.log=L0;
const m=new Function(fs.readFileSync((process.env.ENG||'/tmp/o940')+'/engine.js','utf8')+'\n;return { sbMakeServer, sbMakeKDate, __ENGINE, __GAS_NAMES };')();
const KD=m.sbMakeKDate();
const c=m.sbMakeServer({engine:m.__ENGINE,gasNames:m.__GAS_NAMES,db:{sync:fdb.sync,commit:fdb.commit,cachePut:fdb.cachePut,perf:async()=>{}},storage:fdb.storage,secrets:{},Date:KD});
const un=(r)=>{const o=r.out===undefined?r:r.out;return typeof o==='string'?JSON.parse(o):o};
const lg=un(await c.call('',['boss','',true],'login'));
const ca=async(f,...a)=>un(await c.call(f,[lg.token,...a])),ev=async(s)=>un(await c.call('',['JSON.stringify('+s+')'],'eval'));
const SKIP=/log|perf|cache|seen|feed|알림|기록/i;
const snap=()=>{const o={};const by={};for(const r of D.rows.values())(by[r.tab_uid]=by[r.tab_uid]||[]).push(r);
 for(const t of D.tabs.values()){const L=(by[t.uid]||[]).sort((a,b)=>a.pos-b.pos).map(r=>r.cells.map(x=>x==null?'':x));if(!L.length)continue;const h=L[0];o[t.book+'/'+t.tab]={h,L:L.slice(1).filter(r=>r.some(x=>x!==''))}}
 o.props={h:['k','v'],L:[...(D.props||new Map())].filter(([k])=>!/^FS_|^__|:v$|_AT$/.test(k)).map(([k,v])=>[k,typeof v==='object'?JSON.stringify(v.v===undefined?v:v.v):v])};return o};
const IG=/수정일|수정시각|updatedAt|바꾼|변경일시|^rev$|^at$|modAt|갱신/i;
const diff=(a,b)=>{const out=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(SKIP.test(k))continue;const A=a[k]||{h:[],L:[]},B=b[k]||{h:[],L:[]};
 const row=(t,r)=>JSON.stringify(t.h.map((h,i)=>IG.test(String(h))||r[i]===undefined||r[i]===''?'':h+'='+r[i]).filter(Boolean));
 const ma=new Map(),mb=new Map();A.L.forEach(r=>{const s=row(A,r);ma.set(s,(ma.get(s)||0)+1)});B.L.forEach(r=>{const s=row(B,r);if(ma.get(s))ma.set(s,ma.get(s)-1);else mb.set(s,(mb.get(s)||0)+1)});
 const del=[...ma].filter(([,n])=>n).map(x=>x[0]),add=[...mb].map(x=>x[0]);
 if(!del.length&&!add.length)continue;
 // 같은 첫 칸이면 칸 단위로
 const u=[];const D2=del.map(s=>JSON.parse(s)),A2=add.map(s=>JSON.parse(s));
 D2.forEach(d=>{const i=A2.findIndex(x=>x&&x[0]===d[0]);if(i>=0){const x=A2[i];A2[i]=null;const s1=d.filter(y=>!x.includes(y)),s2=x.filter(y=>!d.includes(y));u.push(d[0]+': '+s1.join(',').slice(0,220)+' → '+s2.join(',').slice(0,220))}else u.push('− '+d.join(',').slice(0,260))});A2.forEach(x=>x&&u.push('+ '+x.join(',').slice(0,260)));
 out.push(k+' ['+u.length+'] '+u.slice(0,4).join('\n       '))}return out};
return {ca,ev,snap,diff,D,KD,tok:lg.token,raw:async(f,a)=>un(await c.call(f,a))}};
