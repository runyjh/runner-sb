// (S989-61) 일시단가 「시흥 2/708CD」 처럼 띄어 쓴 캠프도 그 캠프로 (그런 캠프가 있을 때만) · 부담을 풀 때 손으로 적은 줄 때문에 차액 줄을 안 만들면 알림: ENG=<빌드> node sbtest/ts989-61.js
(async () => {
  const H = await require('./sim-h.js')(), { ca, ev } = H; let bad = 0;
  const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
  await ev("(function(){var c=master_().camps;return c.map(function(x){return stlShort_(x.name)}).join()})()").then((x) => { if (!String(x).split(',').includes('시흥2')) throw new Error('시흥2 캠프가 없음 ' + x); });
  const p = (t) => ev('(function(){var x=stlTmpRoutes_(' + JSON.stringify(t) + ');return x.join()+(x.bad.length?" ✗"+x.bad.join():"")})()');
  for (const [t, w] of [['시흥 2/708CD', '시흥2|708C,시흥2|708D'], ['시흥 2·708C', '시흥2|708C'], ['시흥 2 노선 708C', '시흥2|708C'], ['시흥 2 D1 708C', '시흥2|708C'], ['시흥 2|708C', '시흥2|708C'], ['시흥 2 캠프 708C', '시흥2|708C'], ['시흥2 캠프 12 708C', '시흥2|12,시흥2|708C'], ['시흥2 708CD', '시흥2|708C,시흥2|708D'], ['708C 708D', '708C,708D'], ['없는곳 12 708C', '없는곳12|708C'], ['A_없는곳 2/708CD', 'A_없는곳2|708C,A_없는곳2|708D'], ['없는곳 2 D1 708CD', '없는곳2|708C,없는곳2|708D'], ['없는곳 2 노선/708C', '없는곳2|708C'], ['없는곳 2 52A', '없는곳2|52A'], ['CP1_없는곳 2 708C', 'CP1_없는곳2|708C'], ['없는곳 12', ''], ['노선 12', '12']]) { const g = await p(t); ok(g === w, t + ' → ' + g); }
  await ev("(function(){stlAppend_('stl_vendors',[{name:'히어로시험',ids:'runhero1',price:'900'}]);stlBump_();return 1})()");
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId,t:o.driverType,l:o.loginId}})");
  const P = L.find((d) => /^\d{3}[A-Z]$/.test(d.b)), B = L.find((d) => d.t === '백업' && d.c === P.c), D = '2026-12-29', cell = async (id) => (await ev("schCellsOf_('" + id + "',['" + D + "'])"))[D] || '';
  const put = async (id, v) => ca('adm_schSave', [{ row: id, date: D, value: v, old: await cell(id) }]);
  await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 100]'); await put(P.id, '용차 히어로시험');
  await ev("(function(){stlAppend_('stl_yongcha',[{date:'" + D + "',who:'히어로시험',route:'996A',mode:'건당',payer:'" + P.name + "',payerId:'" + P.l + "'}]);stlBump_();return 1})()");
  const r0 = await put(B.id, '용차 히어로시험 (청구없음) [' + P.b + ' · 부담 ' + P.name + ' 150]'); ok(!/손으로 적은/.test(JSON.stringify(r0)), '부담 금액만 고치면 알림 없음 ' + JSON.stringify(r0).slice(0, 200));
  const r = await put(B.id, ''); ok(/손으로 적은 용차 청구 줄/.test(JSON.stringify(r)), '부담을 풀 때 알림 ' + JSON.stringify(r).slice(0, 200));
  console.log(bad ? '문제 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
