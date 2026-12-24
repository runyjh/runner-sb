// 자료 제출 · 배번호 무작위 시험: node sbtest/sim-doc.js <seed> <초>  (ENG=/tmp/o940)
// 지키는 것: 신청서 칸 = 제출 줄의 파일 · 쓰는 파일은 안 지워짐 · 안 쓰는 파일은 정리됨 · 3칸 확인 전 쿠팡 전달 안 됨 · 보낸 뒤 안 바뀜
(async()=>{const H=await require('./sim-h.js')();let seed=+process.argv[2]||1;const T=Date.now()+(+process.argv[3]||60)*1e3;let n=0,bad=0;const CNT={};
while(Date.now()<T){const src=`(function(){var out={bad:[],ok:{},no:{}},S=${seed};var R=function(n){S=(S*1103515245+12345)&0x7fffffff;return Math.floor(S/0x7fffffff*n)};
try{
 if(!props_().DOCS_FOLDER_ID){PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID',DriveApp.createFolder('시험').getId());_props=null}
 var AD=readAll_(SH.ADMINS).filter(function(x){return x.id&&x.status===AST.ACTIVE});requireAdmin_=function(){return{name:'시험',id:String(AD[0].id),loginId:'adm1'}};
 var cv=docCanView_;docCanView_=function(){return true};var who;pmUser_=function(){return{id:String(who)}};pmAlertAdd_=function(){};pmPushLater_=function(){};
 var png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',F={data:png,mime:'image/png'};
 var D=readAll_(SH.DRIVERS).filter(function(d){return d.id&&d.name&&d.status===ST.ACTIVE}).slice(${n%9*4},${n%9*4+4});
 var dead=function(u){try{return DriveApp.getFileById(docFileId_(u)).isTrashed()}catch(e){return true}};
 var types=docCfg_().types.filter(function(t){return t.on}).map(function(t){return t.id});var log=[];
 var pick=function(L){return L[R(L.length)]};var sent={};var seenF={};
 for(var q=0;q<140;q++){
  var ids=D.map(function(d){return String(d.id)}),A=readAll_(SH.BIB).filter(function(b){return ids.indexOf(String(b.driverId))>=0}),Q=docRows_().filter(function(o){return ids.indexOf(String(o.driverId))>=0});
  var a=A.length?pick(A):null,o=Q.length?pick(Q):null,k=R(17),r,nm;
  if(k==5&&R(5))continue;if(k==0){nm='bibNew';r=adm_bibSave('x',{driverId:pick(ids),kind:R(4)?'신규':'재허가'})}
  else if(k<=4){if(!a)continue;var act=['submit','approve','sent','reject','reopen','approve','sent'][R(7)];nm='bib:'+act;r=adm_bibStatus('x',a.id,act,act=='approve'?'89배'+(1000+R(9000)):act=='reject'?'사유':'')}
  else if(k==5){if(!a)continue;nm='bibDel';r=adm_bibDelete('x',a.id)}
  else if(k==6){nm='req';r=adm_docReq('x',{driverIds:[pick(ids),pick(ids)],typeId:R(3)?pick(types):'bib',reason:'시험'+R(3),due:'auto',date:''})}
  else if(k<=9){if(!o)continue;who=o.driverId;nm='up';r=api_docUp('x',o.id,R(5)?[F]:[F,F],true)}
  else if(k<=12){if(!o)continue;var y=R(4)>0;nm='chk'+y;r=adm_docCheck('x',o.id,y,y?'':'다시',R(8)?o.ver:Number(o.ver)-1)}
  else if(k==13){if(!o)continue;nm='cancel';r=adm_docCancel('x',o.id)}
  else if(k==14){if(!a)continue;var bk=pick(['permit','car','qual']);nm='proxy';r=adm_bibDocUp('x',a.id,bk,R(3)?F:null,R(2)==0)}
  else if(k==15){if(!a)continue;who=a.driverId;nm='oldUp';r=api_bibDocUp('x',a.id,pick(['permit','car','qual']),F)}
  else {nm='tick';cache_().remove('docTick');docTick_();r={ok:true}}
  log.push(nm+'('+(a?String(a.id).slice(-3):'')+','+(o?String(o.id).slice(-3)+':'+o.typeId:'')+')'+(r&&r.ok?'O':'X '+(r&&r.msg)));
  var kk=r&&r.ok?'ok':'no';out[kk][nm]=(out[kk][nm]||0)+1;if(r&&!r.ok&&/처리 중 오류|서버/.test(String(r.msg)))out.bad.push('오류 '+nm+' '+r.msg);
  var A2=readAll_(SH.BIB).filter(function(b){return ids.indexOf(String(b.driverId))>=0}),Q2=docRows_().filter(function(o){return ids.indexOf(String(o.driverId))>=0}),DR=readAll_(SH.DRIVERS),live={};
  var B=function(m){out.bad.push(m+' ← '+log.slice(-6).join(' | '))};
  A2.forEach(function(b){var L=Q2.filter(function(o){return o.bibId==b.id&&o.status!==DOC_ST.CANCEL}),by={};
   if((b.status===BST.FINAL)&&b.kind!=='재허가'&&L.length!==3)B('최종서류인데 칸 '+L.length);
   L.forEach(function(o){if(by[o.typeId])B('칸 겹침');by[o.typeId]=1;var f=docBibField_(o),x=docFiles_(o);if(str_(b[f])!==(x[0]||''))B('신청서 칸과 제출 파일 다름 '+o.typeId+' '+o.status);if((o.status===DOC_ST.SUB||o.status===DOC_ST.OK)&&!x.length)B('파일 없는 '+o.status)});
   ['docPermit','docCar','docQual'].forEach(function(f){if(b[f]&&dead(b[f]))B('신청서가 지운 파일을 가리킴 '+f)});
   if(b.status===BST.APPROVED&&b.kind!=='재허가'){if(!L.length||L.some(function(o){return o.status!==DOC_ST.OK}))B('확인 전 쿠팡 전달');var s=JSON.stringify([b.docPermit,b.docCar,b.docQual]);if(sent[b.id]&&sent[b.id]!==s)B('보낸 뒤 파일 바뀜');sent[b.id]=s}});
  Q2.forEach(function(o){docFiles_(o).forEach(function(u){if(dead(u))B('제출 줄이 지운 파일을 가리킴 '+o.typeId+' '+o.status);live[u]=1;if(docTrashOf_(o).indexOf(u)>=0)B('쓰는 파일이 지울 목록에');seenF[u]=o.id});if(o.bibId&&!A2.some(function(b){return b.id==o.bibId}))B('없는 신청서의 칸')});
  var open={};Q2.forEach(function(o){var fk=docFixKey_(o);if(fk&&o.status!==DOC_ST.CANCEL&&o.status!==DOC_ST.OK){var z=o.driverId+fk;if(open[z])B('고정 서류 요청 겹침');open[z]=1}});
  DR.forEach(function(d){if(ids.indexOf(String(d.id))<0)return;Object.keys(DOCS).forEach(function(k){var u=d[DOCS[k].col];if(u&&seenF[u])B('기사 칸이 제출 파일을 직접 가리킴');if(u&&docFileId_(u)&&/^http/.test(u)&&out.t0&&dead(u))B('기사 서류 칸 파일 지워짐 '+k)})});
  if(out.bad.length>3)break}
 for(var w=0;w<6;w++){cache_().remove('docTick');docTick_()}
 var liv={};docRows_().forEach(function(o){docFiles_(o).forEach(function(u){liv[u]=1})});Object.keys(seenF).forEach(function(u){if(!liv[u]&&!dead(u)&&!docRows_().some(function(o){return docTrashOf_(o).indexOf(u)>=0}))out.bad.push('안 쓰는 파일 남음 '+log.filter(function(x){return x.indexOf(String(seenF[u]).slice(-3))>=0}).slice(-6).join(' | '))});
}catch(e){out.bad.push('멈춤 '+(e&&e.stack||e))}
return out})()`;
const r=await H.ev(src);if(!r||!r.bad){console.log('ev?',JSON.stringify(r).slice(0,400));break}
n++;bad+=r.bad.length;['ok','no'].forEach(k=>Object.entries(r[k]).forEach(([a,b])=>CNT[a+':'+k]=(CNT[a+':'+k]||0)+b));if(r.bad.length&&bad<14)console.log('■',seed,r.bad.slice(0,3).map(x=>x.slice(0,700)).join('\n  '));seed=(seed*7+13)%1e6}
console.log('n',n,'bad',bad,JSON.stringify(CNT));process.exit(0)})();
