// (S989-8) 로그인 열쇠가 PV 로 시작해도 정상 로그인 · 미리 보기 열쇠는 그대로 · 사용: ENG=<빌드> node sbtest/ts989-8.js
(async()=>{const H=await require('./sim-h.js')();const {ev,raw,ca}=H;const L=[];const ok=(c,m)=>{L.push(c);console.log((c?'정상 ':'문제 ')+m)};
 const D=await ev("(function(){var o=readAll_(SH.DRIVERS).filter(function(d){return d.status===ST.ACTIVE&&/^\\d{3}/.test(d.baseRoute)})[0];return o.id})()");
 for(const p of ['PV','AB']){const t=await ev("(function(){newToken_=function(){return '"+p+"'+'x_-'+new Array(39).join('Q')};return createSession_('"+D+"',true).token})()");const r=await raw('api_checkSession',[t]);ok(r.ok===true,p+' 로 시작하는 열쇠 로그인 '+t.length+'자 '+(r.ok?'됨':r.code))}
 const pv=await ca('adm_previewStart',D);const t=pv.token||pv.tok||pv.key||Object.values(pv).find(x=>/^PV/.test(x));const r=await raw('api_checkSession',[t||'']);ok(!!t&&r.ok===true,'미리 보기 열쇠 '+(t||'').length+'자 '+(r.ok?'됨':JSON.stringify(r)+JSON.stringify(pv).slice(0,200)));
 console.log(L.every(Boolean)?'모두 정상 / '+L.length:'문제 있음');process.exit(L.every(Boolean)?0:1)})();
