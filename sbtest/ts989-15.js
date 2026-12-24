// (S989-15) 제미나이 검토에서 나온 것: 회전 적은 품앗이 노선의 정산 · 선지급 기사가 못 갚은 가불의 자금배분 · 「201A, 202B (D1)」
//  사용: node sbtest/ts989-15.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0; const M = '2026-11';
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-12T10:00:00+09:00'));
  const r = await ev("['201A(D1)','201A(D1,D2),202B(F3)','201AB','201A 202-BC'].map(function(x){return stlYongRoutes_(x).join()}).join('|')");
  ok('1 회전을 적은 노선도 배송 줄과 맞음', r === '201A|201A,202B|201A,201B|201A,202B,202C', r);

  const dr = await ev("stlResult_('" + M + "',false).summary.drivers.filter(function(d){return !d.ceo&&!d.vendor&&d.net>0}).slice(0,2).map(function(d){return {id:d.id,name:d.name,net:d.net}})");
  const F = () => ev("(function(){stlEarlyIds_=function(s){var o={};s.drivers.forEach(function(d){if(" + JSON.stringify(dr.map((x) => x.id)) + ".indexOf(d.id)>=0)o[d.id]=d});return o};var f=stlFund_('" + M + "'),v=function(k){return f.items.filter(function(i){return k(i)}).reduce(function(a,i){return a+i.plan},0)};return {e:v(function(i){return i.key==='early'}),d:v(function(i){return i.key==='driver'}),adv:v(function(i){return /가불/.test(i.label)}),net:stlResult_('" + M + "',false).summary.drivers.filter(function(d){return d.id==='" + dr[0].id + "'})[0].net}})()");
  const f0 = await F(), due = await ev("(function(){var c=stlCfg_(),d='2026-10-25';for(var i=0;i<90;i++){var x=ymd_(addDays_(parseYmd_(d),i));if(stlAdvMonth_(x,c)==='" + M + "')return x}})()");
  const t = await ca('adm_stlTable', 'advance', M), sv = await ca('adm_stlTableSave', 'advance', M, t.rows.concat([{ name: dr[0].name, acct: dr[0].id, date: '2026-10-05', amt: '90000000', due, paid: '', memo: '' }]), t.seen || null);
  const f1 = await F(), got = f1.adv - f0.adv;
  ok('2 선지급 기사가 못 갚은 가불은 상환 줄에 안 넣고 다른 선지급 기사 몫도 그대로', sv.ok && f1.net < 0 && f1.d === f0.d && f1.e === f0.e - dr[0].net && got > 0 && got < 90000000 && got === 90000000 + f1.net, { sv: sv.msg, f0, f1, dr, got });

  const w = await ev("(function(){var me=readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)})[0];return ['201A, 202B (D1)','201A(D1), 202B(F3)','201AB (D1,D2)','201A,202B'].map(function(b){rcHome_=function(){return {campId:me.schCampId,baseRoute:b}};var q=pmWorkDays_(me),k=Object.keys(q).filter(function(d){return !q[d].cell})[0];return k?q[k].rot:'없음'}).join('|')})()");
  ok('3 뒤에 띄어 적은 회전은 앞 노선 모두에', w === '201A(D1),202B(D1)|201A(D1),202B(F3)|201AB(D1,D2)|', w);
  console.log(bad ? '■ 실패 ' + bad : '■ 모두 통과'); process.exit(bad ? 1 : 0);
})();
