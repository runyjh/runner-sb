// (S989-54) 노선 이관이 용차 칸([노선 · 부담])과 그 정산 청구 줄의 번호도 바꾸고, 취소하면 되돌림: ENG=<빌드> node sbtest/ts989-54.js
(async () => {
  const H = await require('./sim-h.js')(), { ca, ev } = H; let bad = 0;
  const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
  await ev("(function(){stlAppend_('stl_vendors',[{name:'히어로시험',ids:'runhero1',price:'900'},{name:'둘째업체',ids:'runsec1',price:'950'}]);stlBump_();return 1})()");
  const L = await ev("readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&!titleOf_(o)}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCampId,t:o.driverType}})");
  const fix = L.filter((d) => /^\d{3}[A-Z]$/.test(d.b)), P = fix[0], B = L.find((d) => d.t === '백업' && d.c === P.c), Q = fix.find((d) => d.c !== P.c);
  const camps = await ev("master_().camps.map(function(c){return {id:c.id,s:stlShort_(c.name)}})"), sh = (id) => camps.find((c) => c.id === id).s;
  const D = '2026-12-29', num = P.b.slice(0, 3), T = P.b.slice(3), cell = async (id) => (await ev("schCellsOf_('" + id + "',['" + D + "'])"))[D] || '';
  const put = async (id, v) => ca('adm_schSave', [{ row: id, date: D, value: v, old: await cell(id) }]);
  const lines = () => ev("stlRead_('stl_yongcha').filter(function(r){return r.date}).map(function(r){return r.payer+':'+r.route+':'+(r.unitCut||'')}).sort()");
  const c1 = '용차 히어로시험 (청구없음) [' + P.b + '(D1) · 부담 ' + P.name + ' 100, ' + B.name + ' 50]', c2 = '용차 히어로시험 (청구없음) [' + sh(P.c) + ' ' + P.b + ' · 부담 ' + Q.name + ' 70]';
  await put(B.id, c1); await put(Q.id, c2); await put(P.id, '용차 둘째업체');
  const l0 = await lines(); ok(l0.length === 4 && l0.every((x) => x.includes(':' + P.b + ':')), '1 청구 줄 네 개 ' + l0);
  const go = async (toCampId, w1, w2, t) => {
    const f = { fromCampId: P.c, fromNum: num, toCampId, toNum: '991', date: '2026-12-28', copyPrice: true };
    const dry = await ca('adm_rcMove', f, true); ok(dry.ok && !dry.warnings.some((x) => /차액 청구/.test(x)), t + ' 미리보기에 손으로 바꾸라는 말 없음');
    ok((await cell(B.id)) === c1 && String(await lines()) === String(l0), t + ' 미리보기는 아무것도 안 바꿈');
    const r = await ca('adm_rcMove', f, false); ok(r.ok, t + ' 적용 ' + (r.msg || ''));
    ok((await cell(B.id)) === w1 && (await cell(Q.id)) === w2, t + ' 칸 ' + (await cell(B.id)) + ' / ' + (await cell(Q.id)));
    const l1 = await lines(); ok(l1.length === 4 && l1.every((x) => x.includes(':991' + T + ':')), t + ' 청구 줄 ' + l1);
    const x = await ca('adm_rcCancel', r.moveId); ok(x.ok && (await cell(B.id)) === c1 && (await cell(Q.id)) === c2 && String(await lines()) === String(l0), t + ' 취소하면 칸 · 청구 줄 모두 되돌림 ' + (x.msg || ''));
  };
  await go(P.c, c1.replace(P.b, '991' + T), c2.replace(P.b, '991' + T), '2 같은 캠프');
  const o = camps.find((c) => c.id !== P.c && c.id !== Q.c);
  await go(o.id, c1.replace(P.b, o.s + ' 991' + T), c2.replace(sh(P.c) + ' ' + P.b, o.s + ' 991' + T), '3 다른 캠프');
  console.log(bad ? '문제 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
})();
