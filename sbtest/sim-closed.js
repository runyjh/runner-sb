// 마감한 달은 얼어 있어야 함: 마감 뒤 기사 정보 · 단가 · 설정 · 캠프를 아무렇게나 바꾸고 마감한 달 화면을 앞뒤로 견줌
//  ENG=<빌드> node sbtest/sim-closed.js <씨앗> <초>
(async()=>{const make=require('./sim-h.js');let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const end=Date.now()+(+process.argv[3]||50)*1000,M='2026-11';let rnd=0,bad=0,done=0;const seen={};
const VOL=/^(_ms|ver|sig|at|now|today|stamp|computedAt|dv|_ver)$/;
const df=(a,b,p,o)=>{if(o.length>5)return o;if(!a||!b||typeof a!=='object'||typeof b!=='object'){if(a!==b)o.push(p+': '+String(JSON.stringify(a)).slice(0,110)+' → '+String(JSON.stringify(b)).slice(0,110));return o}for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!VOL.test(k))df(a[k],b[k],p+'.'+k,o);return o};
const F=[['adm_stlMonth',M],['adm_stlPnl',M],['adm_stlReportExtra',M],['adm_stlReportYear',M],['adm_stlTax',M],['adm_stlFund',M],['adm_stlPayList',M],['adm_stlAdjSummary',M],['adm_stlFbView',M],['adm_stlTaxPack',[M],false],['adm_einvYear','2026'],['adm_insRepList',M]];
while(Date.now()<end&&bad<14){rnd++;const {ca,ev}=await make();
 const c=await ca('adm_stlClose',M,true);if(!c.ok){console.log('마감 안 됨',c.msg);break}
 const look=async()=>{const o={};for(const [f,...a] of F){const r=await ca(f,...a);o[f]=r;if(!r.ok&&rnd===1&&!seen[f]){seen[f]=1;console.log(f,r.msg)}}return o};
 let A=await look();const dr=await ev("(function(){var s={};stlResult_('"+M+"',false).summary.drivers.forEach(function(d){s[d.ownerId]=1});return readAll_(SH.DRIVERS).filter(function(o){return s[o.id]}).map(function(o){return {id:o.id,name:o.name,l:o.loginId,c:o.schCampId}})})()"),camps=[...new Set(dr.map(d=>d.c))];
 for(let i=0;i<4&&Date.now()<end;i++){const d=pk(dr),k=pk(['name','login','camp','ws','del','cfg','biz','price','campnm','type','acct','ins','stop']);let r,t=k+' '+d.name+'('+d.l+')';const up=f=>ca('adm_updateDriver',d.id,f,null);
  if(k==='name')r=await up({name:'개명'+(R()*1e4|0)});else if(k==='login')r=await up({loginId:'newid'+(R()*1e5|0)});else if(k==='camp')r=await up({schCampId:pk(camps)});else if(k==='ws')r=await up({workStatus:'퇴사',leaveDate:'2026-11-15'});
  else if(k==='del')r=await ca('adm_deleteDriver',d.id,(await ev("(driverById_('"+d.id+"')||{}).name||''")));else if(k==='biz')r=await up({bizNo:'123-45-6789'+(R()*9|0),bizName:'새상호',taxType:pk(['','간이','면세'])});else if(k==='type')r=await up({driverType:pk(['백업','고정']),stlMode:''});else if(k==='acct')r=await up({bankName:'국민은행',account:'9'+(R()*1e9|0),holder:'딴사람'});else if(k==='ins')r=await up({insEx:'Y'});else if(k==='stop')r=await up({status:'정지'});
  else if(k==='cfg'){r=await ev("(function(){var L=stlRead_('stl_config'),x=L["+(R()*60|0)+"%L.length];if(!/^[\\d.]+%?$/.test(String(x.value)))return {ok:false,msg:x.label};stlSetRow_('stl_config',x._row,{value:String(parseFloat(x.value)*1.5+1)});stlBump_();return {ok:true,l:x.label+' '+x.value}})()");t='설정 '+(r.l||'')}
  else if(k==='campnm'){const c=await ev("master_().camps.map(function(c){return {id:c.id,name:c.name}})"),x=pk(c);t='캠프 개명 '+x.name;r=await ca('adm_campSave',{id:x.id,name:'새'+x.name})}
  else r=await ev("(function(){var L=readAll_(SH.PRICES),n=0;L.forEach(function(x){if(+x.price>0){writeFields_(SH.PRICES,x._row,{price:String(+x.price+77)});n++}});bumpMaster_();return {ok:n>0,msg:'단가 줄 '+n}})()").catch(e=>({ok:false,msg:e.message}));
  if(!r.ok){if(!seen[k+r.msg]){seen[k+r.msg]=1;console.log('✗',t,String(r.msg).slice(0,90))}continue}done++;
  const B=await look();for(const f in A){const o=df(A[f],B[f],f.slice(4),[]);if(o.length){const key=k+f+o[0].replace(/\.\d+/g,'').split(':')[0];if(!seen[key]){seen[key]=1;bad++;console.log('■',t,'\n   ',o.slice(0,4).join('\n    '))}}}A=B}}
console.log('판',rnd,'바꿈',done,'bad',bad);process.exit(0)})();
