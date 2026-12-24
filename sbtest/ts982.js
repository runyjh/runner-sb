// (S982) 홈 할 일: 확정된 품앗이를 맡은 기사를 명단에서 지워도 알려 줌
//  사용: node sbtest/ts982.js  (ENG=<빌드 폴더> 로 다른 묶음)
if (!process.env.ENG) process.env.ENG = require('path').join(__dirname, '..');
(async () => {
  const { ca, ev, KD } = await require('./sim-h.js')(); let bad = 0;
  const ok = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  KD.__setClock(() => Date.parse('2026-12-24T10:00:00+09:00'));
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
  const P = L[0], X = L.find((d) => d.c === P.c && d.id !== P.id);
  const r = await ca('adm_pmCreate', { posterId: P.id, date: '2026-12-26', kind: '야간', campId: P.c, route: P.b, price: '1100', mode: 'confirm', toId: X.id, okLow: true, force: true });
  const todo = async () => ((await ca('adm_home', true)).todo || []).filter((t) => t.k === 'pmLeave')[0];
  ok('0 확정', r.ok, r); ok('1 지우기 전엔 안내 없음', !(await todo()));
  await ca('adm_deleteDriver', X.id, X.name); const t = await todo();
  ok('2 지운 뒤 안내', t && t.n === 1 && t.sub.includes(X.name) && t.sub.includes('12/26'), t);
  process.exit(bad ? 1 : 0);
})();
