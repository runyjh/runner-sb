// (S987) 마감한 달의 산재 · 고용 신고 보수액 · 보험료는 요율 설정을 바꿔도 그대로 (안 마감한 달은 새 요율)
//  사용: node sbtest/ts987.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev } = await require('./sim-h.js')(); let bad = 0; const M = '2026-11';
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const see = async () => { const r = await ca('adm_insRepList', M), p = await ca('adm_stlPnl', M); return JSON.stringify([r.rates, r.rows.slice(0, 20).map((x) => [x.name, x.bosu, x.sanAll, x.goyAll]), p.rows[0].ins]); };
  const rate = (k, v) => ev("(function(){var L=STL_CFG.filter(function(d){return d[0]==='" + k + "'})[0][1],r=stlRead_('stl_config').filter(function(x){return x.label===L})[0];stlSetRow_('stl_config',r._row,{value:'" + v + "'});stlBump_();return 1})()");
  const a = await see(); await rate('san', '3%'); const b = await see(); ok('1 마감 전에는 새 요율', a !== b); await rate('san', '1.76%'); ok('2 되돌리면 처음과 같음', await see() === a);
  ok('3 마감', (await ca('adm_stlClose', M, true)).ok); const c = await see(); ok('4 마감해도 숫자는 같음', c === a, [a.slice(0, 300), c.slice(0, 300)]);
  await rate('san', '3%'); await rate('expense', '40%'); await rate('goy', '2%'); const d = await see(); ok('5 마감 뒤 요율을 바꿔도 그대로', d === c, [c.slice(0, 200), d.slice(0, 200)]);
  await ca('adm_stlClose', M, false); ok('6 마감을 풀면 새 요율', await see() !== c);
  process.exit(bad ? 1 : 0);
})();
