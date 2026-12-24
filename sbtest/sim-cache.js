// 임시 저장(캐시) 신선도: 무엇이든 저장한 바로 뒤에 읽은 화면 자료가 캐시 없이 새로 계산한 것과 같은지 · ENG=<빌드 폴더> node sbtest/sim-cache.js <씨앗> <초>
process.env.NOCACHE='1';
(async()=>{const H=await require('./sim-h.js')();const {ca,ev,raw,KD}=H;
let sd=+process.argv[2]||1;const R=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff},pk=a=>a[R()*a.length|0];
const now=Date.parse('2026-12-24T10:00:00+09:00'),r0=Date.now();KD.__setClock(()=>now+Date.now()-r0);const day=n=>new Date(now+9*3600e3+n*864e5).toISOString().slice(0,10);
await ca('adm_appCfgSet',{menu:{eod:true}});await ca('adm_schWeek','2026-12-27');
const drv=await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
const camps=await ev("Object.keys(campMap_())"),routes=await ev("readAll_(SH.ROUTES).map(function(o){return {id:o.id,c:o.campId,s:o.status}})");
const u=drv[5];u.tok=await ev("createSession_('"+u.id+"',true).token");const u2=drv[12];u2.tok=await ev("createSession_('"+u2.id+"',true).token");
const M='2026-12',Y='2026';
const RD=[['adm_home',true],['adm_homeStl',true],['adm_listDrivers'],['adm_schWeek','2026-12-27'],['adm_schRange','2026-12-20','2027-01-02'],['adm_schUploadTable','2026-12-27',''],['adm_issueList',{}],['adm_schRunMarks','2026-12-20','2027-01-02'],['adm_schYear','2027'],['adm_campRoutes'],['adm_routeAll'],['adm_rcList'],['adm_pmMeta'],['adm_pmList',{}],['adm_seenList'],['adm_noticeList'],['adm_memoMonth',M],['adm_docList'],['adm_bibList'],['adm_accList'],['adm_eodDay',day(-1)],['adm_eodOn'],['adm_fakeList'],['adm_fbpList'],['adm_perfList',4],['adm_slaList',4],['adm_fbList'],['adm_peakList',''],['adm_lineageList'],['adm_negoGet',Y],['adm_negoBase',Y],['adm_routeVolumes'],['adm_stlMonth',M,false],['adm_stlPnl',M],['adm_stlReportExtra',M],['adm_stlReportYear',M],['adm_stlTax',M],['adm_stlFund',M],['adm_stlBank'],['adm_stlForecast',M,false],['adm_stlDrivers'],['adm_stlIdsView',M],['adm_stlPayList',M],['adm_stlAdjSummary',M],['adm_stlFbView',M],['adm_payList',M],['adm_insRepList',M],['adm_insYear',Y,''],['adm_einvList',M],['adm_einvYear',Y,''],['adm_tiList'],['adm_uiText',false],['adm_appCfg'],['adm_cpStlSched'],['adm_checkReports'],['adm_gdList'],['adm_bankList',M],['adm_coDocList'],['adm_companyGet'],['adm_docCfg'],['adm_pmCfg'],['adm_stlTable','vendors',M],['adm_stlTable','usage',M],['adm_stlTable','adjust',M],['adm_stlTable','advance',M],['adm_stlTable','leave',M],['adm_stlTable','camps',M],['adm_stlTable','staff',M],['adm_stlTable','alloc',M],['adm_clsList',true],['adm_myVol'],['adm_peakMap'],
 ...['api_myProfile','api_notices','api_pmQuick','api_pmAvailMine','api_pmAvailList','api_pmForm','api_myInfo','api_bdRecent','api_myPerf','api_myFb','api_myFake','api_myPeak','api_myVol','api_docMine','api_eodGet','api_bibMine','api_gdList','api_fbpRoutes'].map(f=>['@'+f]),['@api_pmList',{}],['@api_mySchedule',M],['@api_mySchedule','2027-01'],['@api_campSchedule',M],['@api_campSchedule'],['@api_pmMine','posted'],['@api_pmMine','applied'],['@api_pmMine','done'],['@api_mySettle',true],['@api_memoMonth',M],['@api_routeInfo',u.c],['@api_pmAlerts',0,''],['@api_bdList',{}]];
const W=[
 ['기사',async()=>{const d=pk([u,pk(drv)]),V={workStatus:['퇴사','휴직','재직'],leaveDate:['2026-12-20','2026-12-28',''],driverType:['고정','백업','외부용차'],title:['','팀장'],schCampId:camps,baseRoute:['200A','305BC'],fixedOff:['일','월,화',''],insEx:['Y',''],fbCut:['13%',''],name:['이름'+(R()*99|0)],enr:['완료','대상'],planPat:['Y',''],tiOn:['Y',''],memo:['m'+(R()*99|0)]},k=pk(Object.keys(V)),v=pk(V[k]);return [d.id+' '+k+'='+v,await ca('adm_updateDriver',d.id,{[k]:v})]}],
 ['칸',async()=>{const d=pk([u,u2,pk(drv)]),dt=day((R()*8|0)-2),old=(await ev("schCellsOf_('"+d.id+"',['"+dt+"'])"))[dt]||'',v=pk([d.b,'휴무','노쇼',d.b+' (D1)','출근','용차']);return [d.b+' '+dt+' '+old+'→'+v,await ca('adm_schSave',[{row:d.id,date:dt,value:v,old}])]}],
 ['이슈',async()=>{const d=pk([u,pk(drv)]),dt=day((R()*8|0)-2),res=pk(['노쇼','병가','물량조율']);return [dt+res,await ca('adm_schIssueSave',{driverId:d.id,date:dt,end:dt,result:res,cut:res==='물량조율'?d.b+' (D1)':'',kind:'차량고장',reason:'r',sub:'',subWho:'',qty:'',force:true})]}],
 ['이슈삭제',async()=>{const L=await ev("schIssues_().map(function(x){return x.id})");return ['',L.length?await ca('adm_schIssueDel',pk(L)):{ok:false}]}],
 ['품앗이',async()=>{const P=pk([u,u2,pk(drv)]),Z=pk([u,u2,pk(drv)]),dt=day((R()*7|0)-1);return [dt,await ca('adm_pmCreate',{posterId:P.id,date:dt,kind:'주간',time:'',campId:P.c,route:P.b,area:'',qty:'',top:'',price:'1100',pay:'',useId:pk(['','주는 기사 아이디']),desc:'',secret:'',mode:pk(['confirm','open']),toId:Z.id,memo:''})]}],
 ['품앗이취소',async()=>{const L=await ev("pmData_().jobs.map(function(x){return x.id})");return ['',await ca('adm_pmAction',pk(L),pk(['cancel','close','reopen','back']),'')]}],
 ['품앗이삭제',async()=>{const L=await ev("pmData_().jobs.map(function(x){return x.id})");return ['',await ca('adm_pmDelete',[pk(L)])]}],
 ['지원',async()=>{const L=await ev("pmData_().jobs.filter(function(j){return j.date>='"+day(0)+"'}).map(function(x){return x.id})");return ['',L.length?await raw('api_pmApply',[u.tok,pk(L),'']):{ok:false}]}],
 ['가능일',async()=>['',await raw('api_pmAvailSave',[u.tok,[{date:day(1+(R()*5|0)),kind:'주간'}],'m',{}])]],
 ['공지',async()=>['',await ca('adm_noticeSave',{title:'t'+(R()*99|0),content:'c',pinned:R()<.5,target:'전체'})]],
 ['공지삭제',async()=>{const L=await ev("readAll_(SH.NOTICES).map(function(x){return x.id})");return ['',L.length?await ca('adm_noticeDelete',pk(L)):{ok:false}]}],
 ['메모',async()=>['',await ca('adm_memoSave',{date:day(R()*5|0),content:'m'+(R()*99|0),title:'t',share:'전체'})]],
 ['기사메모',async()=>['',await raw('api_memoSave',[u.tok,{date:day(1),content:'dm',title:'t'}])]],
 ['노선상태',async()=>{const r=pk(routes);r.s=r.s==='정지'?'사용':'정지';return [r.id+r.s,await ca('adm_routeStatus',[r.id],r.s)]}],
 ['노선추가',async()=>['',await ca('adm_routeSave',{campId:pk(camps),code:(600+(R()*300|0))+'A'})]],
 ['캠프',async()=>{const id=pk(camps),c=await ev("campMap_()['"+id+"']");return ['',await ca('adm_campSave',{id,name:c.name,address:'주소'+(R()*99|0),memo:''})]}],
 ['단가',async()=>{const d=pk([u,pk(drv)]);return ['',await ca('adm_priceSave',d.c,[{num:d.b.slice(0,3),level:2,value:d.b.slice(3),p1:String(1000+(R()*300|0)),p2:'900'}])]}],
 ['이관',async()=>{const d=pk(drv);return ['',await ca('adm_rcMove',{fromCampId:d.c,fromNum:d.b.slice(0,3),toNum:String(600+(R()*300|0)),date:day(R()*4|0),toCampId:d.c,copyPrice:true,backups:[]},false)]}],
 ['협상안',async()=>{const d=pk(drv);return ['',await ca('adm_negoSave',Y,[{campId:d.c,num:d.b.slice(0,3),level:2,value:d.b.slice(3),newP1:'1500',fee:''}],{start:'',auto:false})]}],
 ['협상반영',async()=>['',await ca('adm_negoApply',Y)]],
 ['문구',async()=>['',await ca('adm_uiTextSave',[{key:'home.title',value:'v'+(R()*99|0)}])]],
 ['품앗이설정',async()=>['',await ca('adm_pmCfg',{price:String(1000+(R()*5|0)*100),urgAdd:String((R()*3|0)*100),urgCut:'07:00',urgOn:pk(['Y','N'])})]],
 ['정산기사',async()=>{const d=pk([u,pk(drv)]);return ['',await ca('adm_stlDriverSave',[{id:d.id,fee:String(R()*9|0),insEx:pk(['Y',''])}])]}],
 ['마감',async()=>{const c=R()<.5;return [String(c),await ca('adm_stlClose',M,c)]}],
['정산표',async()=>{const t=pk(['vendors','usage','tmp','adjust','advance','yongcha','regular','split','leave','items','camps','config','cost','staff','banks','alloc','banktx','expense']);const T=await ca('adm_stlTable',t,M);if(!T.ok)return [t,T];const rows=(T.rows||[]).map(x=>({...x})),d=pk([u,pk(drv)]),NEW={adjust:{name:d.name,acct:d.id,item:'기타공제',amt:'5000'},advance:{name:d.name,acct:d.id,date:day(-3),amt:'10000'},expense:{date:day(-2),cat:'기타',name:'지출'+(R()*99|0),amt:'7000'},tmp:{name:d.name,driverId:d.id,from:day(-9),to:day(-8),price:'1500'},regular:{name:d.name,acct:d.id,item:'기타공제',amt:'3000'},cost:{cat:'기타',name:'비용',amt:'9000'},vendors:{name:'업체'+(R()*99|0),price:'900'},yongcha:{date:day(-4),who:d.name,whoId:d.id,route:d.b,qty:'10',price:'1000'}};
  if(NEW[t]&&(R()<.6||!rows.length))rows.push(NEW[t]);else if(rows.length&&R()<.3&&!/items|config|alloc|camps|kinds/.test(t))rows.splice(R()*rows.length|0,1);else if(rows.length){const r=pk(rows),k=['amt','price','value','rule','memo'].find(k=>k in r);if(!k)return [t,{ok:false,msg:t+' 열 '+Object.keys(r).join()}];r[k]=/amt|price/.test(k)?String(1000+(R()*9999|0)):k==='value'&&!/^\d+$/.test(r[k])?r[k]:k==='value'?String(+r[k]+1):'m'}else return [t,{ok:false,msg:'빈 '+t}];
  return [t,await ca('adm_stlTableSave',t,M,rows,T.seen||null)]}],
 ['자료요청',async()=>['',await ca('adm_docReq',{driverIds:[u.id],typeId:(await ev('docCfg_().types.filter(function(t){return t.on&&!/^bib/.test(t.id)}).map(function(t){return t.id})'))[0],due:day(3),msg:''})]],
 ['보고',async()=>{const g=await raw('api_eodGet',[u.tok]);if(!g.ok||!g.work)return ['',{ok:false,msg:'보고 없음'}];return ['',await raw('api_eodSave',[u.tok,{date:g.date,qty:100+(R()*99|0),ver:g.report?g.report.ver:'',items:R()<.5?[{kind:'물량조율',route:(g.work.codes||[])[0]||''}]:[]}])]}],
 ['가용끔',async()=>['',await ca('adm_appCfgSet',{eodOn:'Y'})]],
 ['계보',async()=>{const d=pk(drv);return ['',await ca('adm_lineageSave',[{kind:'개명',fromCamp:'군포1',fromCode:d.b,toCamp:'군포1',toCode:'7'+(10+(R()*89|0))+'A',date:day(-(R()*9|0)),memo:''}])]}],
 ['이관취소',async()=>{const L=(await ca('adm_rcList')).rows||(await ca('adm_rcList')).list||[];return ['',L.length?await ca('adm_rcCancel',pk(L).id):{ok:false,msg:'이관 없음'}]}],
 ['확인정리',async()=>['',await ca('adm_seenClear',pk(['all','need','info']))]],
 ['정리취소',async()=>['',await ca('adm_seenClearUndo')]],
 ['급여',async()=>{const P=await ca('adm_payList',M);return ['',P.ok&&(P.rows||[]).length?await ca('adm_payPaid',M,[pk(P.rows).name],R()<.5,day(0),P.stamp):{ok:false,msg:'급여 없음'}]}],
 ['계산서',async()=>['',await ca('adm_tiFromSettle',M,true)]],
 ['자금',async()=>{const F=await ca('adm_stlFund',M),L=F.rows||F.list||[];return ['',L.length?await ca('adm_stlFundSave',M,pk(L).key,{amt:'1000',done:'Y'}):{ok:false,msg:'자금 '+Object.keys(F)}]}],
 ['게시글',async()=>['',await raw('api_bdSave',[u.tok,{title:'t',body:'c'+(R()*99|0),cat:'자유'}])]],
];
// WO · RO = 저장 · 읽기 이름 고르기 (정규식)
if(process.env.WO)W.splice(0,W.length,...W.filter(x=>new RegExp(process.env.WO).test(x[0])));if(process.env.RO)RD.splice(0,RD.length,...RD.filter(x=>new RegExp(process.env.RO).test(x[0])));
const G=new Function('return this')();
const VOL=/^(_st|at|now|ms|_ms|time|t|ver|v|sig|hash|stamp|eng|srv|serverAt|updated|gen|genAt|took|cached|fresh|ts|asOf|seen|rev|lease|token|exp|key|online|act|dirtyAt|computedAt|dataAt|moved)$/i;
const norm=o=>JSON.parse(JSON.stringify(o,(k,v)=>VOL.test(k)?undefined:v));
const df=(a,b,p,o)=>{if(o.length>4)return o;if(!a||!b||typeof a!=='object'||typeof b!=='object'){if(a!==b)o.push(p+': '+String(JSON.stringify(a)).slice(0,90)+' ≠ '+String(JSON.stringify(b)).slice(0,90));return o}for(const k of new Set([...Object.keys(a),...Object.keys(b)]))df(a[k],b[k],p+'.'+k,o);return o};
// TWO=1: 저장은 이 서버, 읽기는 다른 서버에서
const Q=process.env.TWO?H.two():{ca,raw};
const rd=async(x)=>{const [f,...a]=x;try{return norm(f[0]==='@'?await Q.raw(f.slice(1),[u.tok,...a]):await Q.ca(f,...a))}catch(e){return {err:String(e).slice(0,200)}}};
const BADR={};for(const x of RD){const r=await rd(x);if(!r||r.ok===false||r.err)BADR[x[0]]=(r&&(r.msg||r.err))||'?';G.NC=1;const z=await rd(x),z2=await rd(x);G.NC=0;const d=df(z,z2,'',[]);if(d.length)BADR[x[0]]='늘 다름 '+d[0]}
console.log('못 읽거나 늘 다른 것',JSON.stringify(BADR));const L=RD.filter(x=>!BADR[x[0]]);
let n=0,bad=0;const seen={},st={},t0=Date.now();
while(Date.now()-t0<(+process.argv[3]||60)*1000){const w=pk(W);let r;try{r=await w[1]()}catch(e){r=['',{ok:false,msg:'오류 '+e.message}]}const ok=r[1]&&r[1].ok;st[w[0]+(ok?' ✓':' ✗ '+String((r[1]||{}).msg).slice(0,60))]=(st[w[0]+(ok?' ✓':' ✗ '+String((r[1]||{}).msg).slice(0,60))]||0)+1;if(!ok)continue;n++;
 for(const x of L){const a=await rd(x);G.NC=1;const b=await rd(x);G.NC=0;const d=df(a,b,'',[]);if(d.length){const k=w[0]+'|'+x[0]+'|'+d[0].split(':')[0].replace(/\d+/g,'#');if(!seen[k]){seen[k]=1;bad++;if(bad<40)console.log('■',w[0],r[0],'→',x.join(' ').slice(0,60),'\n    ',d.slice(0,3).join('\n     '))}}}}
console.log('저장',n,'어긋남',bad,JSON.stringify(st));process.exit()})();
