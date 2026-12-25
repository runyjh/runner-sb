// (S989-55) 용차 칸의 업체 · 아이디 · 건당 부담이 기사앱의 어떤 응답에도 나가지 않음: ENG=<빌드> node sbtest/ts989-55.js
(async () => {
  const H = await require('./sim-h.js')(), { ca, ev, raw } = H; let bad = 0;
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]$/.test(o.baseRoute)&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId}})");
  const T = (await ev('todayText_()')), day = (n) => new Date(Date.parse(T) + n * 864e5).toISOString().slice(0, 10), P = L[0], M = L.find((d) => d.c === P.c && d.id !== P.id), X = L.find((d) => d.c !== P.c);
  await ev("(function(){stlAppend_('stl_vendors',[{name:'비밀업체',ids:'secretid77',price:'900'}]);stlBump_();return 1})()");
  const V = '용차 비밀업체 (secretid77) (청구없음) [' + P.b + ' · 부담 ' + X.name + ' 7773]';
  await ca('adm_schWeek', T); await ca('adm_schWeek', day(8));
  const ds = [0, 1, 2, 3, 8].map(day), rows = [];
  for (const id of [P.id, M.id]) for (const d of ds) { const o = (await ev("(function(){try{return schCellsOf_('" + id + "',['" + d + "'])}catch(e){return {}}})()"))[d] || ''; rows.push({ row: id, date: d, value: V, old: o }); }
  const sv = await ca('adm_schSave', rows); console.log('칸 저장', sv.ok, sv.saved);
  const src = require('fs').readFileSync((process.env.ENG || '/tmp/o940') + '/engine.js', 'utf8'), fns = [...new Set([...src.matchAll(/function (api_[A-Za-z]+)\((token[^)]*)\)/g)].map((m) => m[1]))].filter((f) => !/Save|Give|Apply|Decide|Pick|Close|Del|Up$|Logout|logout|Reply|Ack|Pair|Push|Password|batch|Post$|Like|Report|Comment|Attach|pushState|appState|signup/.test(f));
  let n = 0;
  for (const who of [P, M, X]) {
    const tok = await ev("(function(){return createSession_('" + who.id + "',true).token})()"), ym = T.slice(0, 7), nx = day(8).slice(0, 7);
    const args = { api_mySchedule: [[ym], [nx]], api_campSchedule: [[ym, ''], [nx, ''], [ym, P.c], [ym, X.c]], api_memoMonth: [[ym]], api_pmOffDay: ds.map((d) => [d]), api_pmList: [[{}]], api_pmMine: [['give'], ['take'], ['']], api_seen: [[[]]], api_pmAlerts: [[0, '']], api_routeInfo: [[P.c]], api_bdList: [[{}]] };
    for (const f of fns) for (const a of args[f] || [[]]) { const r = JSON.stringify(await raw(f, [tok, ...a]).catch((e) => String(e))); n++; if (/비밀업체|secretid77|7773\]/.test(r)) { bad++; const i = r.search(/비밀업체|secretid77|7773\]/); console.log('문제 ' + f, JSON.stringify(a), who === P ? '본인' : who === M ? '같은 캠프' : '부담 기사', r.slice(Math.max(0, i - 80), i + 60)); } }
  }
  const al = await ev("readAll_(SH.PALERT||'pumasi_alerts').map(function(x){return JSON.stringify(x)}).filter(function(t){return /비밀업체|secretid77|7773\]/.test(t)}).slice(0,2)").catch(() => ['x']);
  if (al.length) { bad++; console.log('문제 알림에 있음', al); }
  console.log('부른 수 ' + n + ' · ' + fns.length + '가지'); console.log(bad ? '문제 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})();
