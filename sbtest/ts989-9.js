// (S989-9) 예전 [일감 올리기] 경로로 회전 하나만 적은 노선 올리기는 막고 · 통째로는 됨 · 사용: ENG=<빌드> node sbtest/ts989-9.js
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async()=>{const {ca,ev,raw}=await require('./sim-h.js')();let bad=0;const ok=(c,m)=>{console.log((c?'OK ':'FAIL ')+m);if(!c)bad++};
 const d=await ev("(function(){var t=todayText_();var L=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)&&qualOk_(o)});var o=L[0]||readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)})[0];return {id:o.id,b:o.baseRoute,c:o.schCampId,d:ymd_(addDays_(parseYmd_(t),9)),tok:createSession_(o.id,true).token}})()");
 const o=(await ev("schCellsOf_('"+d.id+"',['"+d.d+"'])"))[d.d]||'';await ca('adm_schSave',[{row:d.id,date:d.d,value:d.b,old:o}]);
 const up=(route)=>raw('api_pmSave',[d.tok,{date:d.d,kind:'주간',time:'09:00',campId:d.c,route,area:'',qty:'100',top:'',car:'탑차',price:'1100',pay:'',useId:'받는 기사 아이디',desc:'',secret:'',mode:'open'}]);
 const a=await up(d.b+'(D1)');ok(!a.ok&&/통째로/.test(a.msg),'회전 하나만 → '+(a.msg||a.ok));const b=await up(d.b);ok(b.ok,'통째로 → '+(b.msg||'됨'));
 console.log(bad?'FAIL '+bad:'ALL OK');process.exit(bad?1:0)})();
