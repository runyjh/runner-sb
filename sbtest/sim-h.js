const fs=require('fs'),T=__dirname+'/';const { makeFakeDb } = require(T+'fake-db.js');process.chdir(T);
module.exports=async function(){const fdb=makeFakeDb({lag:+process.env.LAG||0}),D=fdb.DB;const L0=console.log;console.log=()=>{};{const {seed}=require(T+'seed-big.js');fdb.seed(seed.S)}console.log=L0;
// KNAME=1: 기사 이름을 숫자 없는 한글 이름으로 (통장 이름 맞추기 시험)
if(process.env.KNAME){const k=n=>'김이박최정강조윤장임'[n%10]+'가나다라마바사아자차'[n/10%10|0]+'원준호영수민현우진석'[n/100|0];for(const r of D.rows.values())r.cells=r.cells.map(c=>typeof c==='string'?c.replace(/^기사(\d+)$/,(m,n)=>k(+n)):c)}
// EVICT=0.1: 임시 저장(캐시)을 읽을 때 10% 는 비워진 것으로 (비워져도 결과가 같아야 함)
let eng=fs.readFileSync((process.env.ENG||'/tmp/o940')+'/engine.js','utf8');if(process.env.EVICT)eng=eng.replace('function cache_()',()=>`function cache_() { const c = cache0_(); return { get: function (k) { if (Math.random() < ${+process.env.EVICT}) { c.remove(k); return null; } return c.get(k); }, getAll: function (k) { return c.getAll(k); }, put: function (k, v, t) { return c.put(k, v, t); }, putAll: function (m, t) { return c.putAll(m, t); }, remove: function (k) { return c.remove(k); }, removeAll: function (k) { return c.removeAll(k); } }; }
function cache0_()`);
// NOCACHE=1: 전역 NC 가 켜진 동안은 캐시를 하나도 못 읽음 (로그인 빼고)
if(process.env.NOCACHE)eng=eng.replace('function cache_()',()=>`function cache_() { const c = cache0_(), G = new Function('return this')(); if (!G.NC) return c; const ok = function (k) { return /^ss:|^lk:|^rt:/.test(k); }; return { get: function (k) { return ok(k) ? c.get(k) : null; }, getAll: function () { return {}; }, put: function () {}, putAll: function () {}, remove: function (k) { return c.remove(k); }, removeAll: function (k) { return c.removeAll(k); } }; }
function cache0_()`);
const m=new Function(eng+'\n;return { sbMakeServer, sbMakeKDate, __ENGINE, __GAS_NAMES };')();
const KD=m.sbMakeKDate();
// 서버는 호출마다 시계를 진짜 시각으로 되돌린다 → 시험이 정한 시각(H.KD.__setClock)이 있으면 그 시각으로 돌게
const set0=KD.__setClock;let my=null;KD.__setClock=f=>{if(f&&String(f).includes('RND.t0')){set0(()=>my?my():f())}else if(f===null&&my)set0(my);else{my=f;set0(f)}};
const PW=process.env.PW,W=new Set(),PWL=[]; // PW=1: 「안 됩니다」인데 이미 일부가 저장된 호출 찾기 (한 칸씩 망가뜨린 값도 보내 봄)
const c=m.sbMakeServer({engine:m.__ENGINE,gasNames:m.__GAS_NAMES,db:{sync:fdb.sync,commit:PW?(o)=>{(o.rows||[]).forEach(r=>{const t=D.tabs.get(r.tab_uid)||(o.tabs||[]).find(t=>t.uid===r.tab_uid);W.add((t||{}).tab||'?')});(o.delRows||[]).forEach(i=>{const r=D.rows.get(i);W.add(((r&&D.tabs.get(r.tab_uid))||{}).tab+'-del')});(o.props||[]).forEach(p=>W.add('prop:'+p.k));return fdb.commit.apply(null,[o])}:fdb.commit,cachePut:fdb.cachePut,perf:async()=>{}},storage:fdb.storage,secrets:{},Date:KD});
const un=(r)=>{const o=r.out===undefined?r:r.out;return typeof o==='string'?JSON.parse(o):o};
const lg=un(await c.call('',['boss','',true],'login'));
const bad=['',null,'abc','-1','999999','2026-13-40','없는것',[],{}];let ms=7;const rr=()=>{ms=(ms*1103515245+12345)&0x7fffffff;return ms/0x7fffffff};
const spots=(v,p,o)=>{if(v&&typeof v==='object'){Object.keys(v).forEach(k=>{o.push([v,k,p+'.'+k]);spots(v[k],p+'.'+k,o)})}return o};
const chk=async(f,a,why)=>{W.clear();const r=un(await c.call(f,[lg.token,...a]));const L=[...W].filter(x=>!/log|error|session|perf|^prop:(FS_|LQ_|APP_ONLINE|once|.*(_AT|VER|LAST)$)/i.test(x));if(r&&r.ok===false&&L.length)PWL.push(f+' | '+String(r.msg).slice(0,90)+' | '+L.slice(0,8).join(',')+' | '+why);return r};
const ca=PW?async(f,...a)=>{if(!/List$|Get$|Week$|Range$/.test(f)&&rr()<.6){const b=JSON.parse(JSON.stringify(a)),S=spots(b,'',[]);if(S.length){const s=S[rr()*S.length|0],v=bad[rr()*bad.length|0];s[0][s[1]]=v;await chk(f,b,s[2]+'='+JSON.stringify(v))}}return chk(f,a,'원래 값')}:async(f,...a)=>un(await c.call(f,[lg.token,...a])),ev=async(s)=>un(await c.call('',['JSON.stringify('+s+')'],'eval'));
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
if(PW)process.on('exit',()=>{const m={};PWL.forEach(x=>{const k=x.split(' | ').slice(0,3).join(' | ');m[k]=m[k]||[0,x];m[k][0]++});Object.values(m).forEach(x=>console.log('부분저장',x[0],x[1]))});
// two() = 같은 DB 를 보는 다른 서버 (실제로는 서버가 여러 대)
const two=()=>{const c2=m.sbMakeServer({engine:m.__ENGINE,gasNames:m.__GAS_NAMES,db:{sync:fdb.sync,commit:fdb.commit,cachePut:fdb.cachePut,perf:async()=>{}},storage:fdb.storage,secrets:{},Date:KD});return {ca:async(f,...a)=>un(await c2.call(f,[lg.token,...a])),ev:async(q)=>un(await c2.call('',['JSON.stringify('+q+')'],'eval')),raw:async(f,a)=>un(await c2.call(f,a))}};
return {ca,ev,snap,diff,D,KD,two,tok:lg.token,raw:async(f,a)=>un(await c.call(f,a))}};
