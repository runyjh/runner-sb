// S642 역발행 계산서 자동 만들기 고침 (로컬 시험 서버 _uisrv.js · /__eval): 같은 달 여러 장 · 홈택스 발행 체크 · 손으로 적은 품목 · 0원/명단 빠짐 · 중간 오류 · 정산 아이디 여럿 · 앱 숨김 알림 · 고치기 버튼 명의자 합계
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const rnd = () => '20' + (10 + Math.floor(Math.random() * 9)) + '-0' + (1 + Math.floor(Math.random() * 8));
  const M = rnd();
  const a = await ev(`var out = {}, M = '${M}', mm = Number(M.slice(5, 7));
var D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), me = D[0], two = D[1];
writeFields_(SH.DRIVERS, me._row, { tiOn: 'Y', bizNo: '1234567890', bizName: '시험상회' }); writeFields_(SH.DRIVERS, two._row, { tiOn: 'Y', bizNo: '2234567890', bizName: '둘상회' });
var A = { name: '시험' }, rows = function (id) { return readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === id; }); };
var dr = function (id, own, amt) { return { id: id, name: own === me.id ? me.name : two.name, ownerId: own, invoice: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1) }; };
var R = function (list) { return { summary: { drivers: list } }; };
var mkRow = function (id, amt, extra) { var s = tiSuppliers_().filter(function (x) { return x.id === id; })[0]; var t = Object.assign({ month: M, date: M + '-28', kind: '영수', nts: '미등록', pub: true, supId: id, supDriverId: id, sup: s, buy: tiBuyer_(), items: [{ name: mm + '월 용역비', qty: 1, price: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1), fixed: true }] }, extra || {}); appendObjs_(SH.TAXINV, [Object.assign({ id: 'TX' + Math.random().toString(36).slice(2, 8), createdAt: nowText_(), updatedAt: nowText_() }, tiRow_(t))]); };
// 1) 같은 달 계산서 2장(60만 + 40만) · 정산 110만 → 덮어쓰지 않고 multi
mkRow(me.id, 600000); mkRow(me.id, 400000);
out.r1 = tiAutoClose_(A, M, R([dr('s1', me.id, 1100000)])); out.t1 = rows(me.id).map(function (r) { return tiNum_(r.total); }).sort();
// 2) 정산 아이디 2개(60만 + 40만) → 명의자 1장 100만 · 고치면 두 아이디 모두 ids 에
out.r2 = tiAutoClose_(A, M, R([dr('t1', two.id, 600000), dr('t2', two.id, 400000)])); out.t2 = rows(two.id).map(function (r) { return tiNum_(r.total); });
out.r2b = tiAutoClose_(A, M, R([dr('t1', two.id, 600000), dr('t2', two.id, 500000)])); out.t2b = rows(two.id).map(function (r) { return tiNum_(r.total); });
// 3) 전자세금계산서 메뉴에서 발행 완료 체크(홈택스 대조) → 고치지 않음
appendObjs_(SH.INVCHK, [{ month: M, acct: 't2', name: two.name, total: '500000', done: 'Y', approvalNo: '2026-TEST' }]);
out.r3 = tiAutoClose_(A, M, R([dr('t1', two.id, 600000), dr('t2', two.id, 700000)])); out.t3 = rows(two.id).map(function (r) { return tiNum_(r.total); });
JSON.stringify(out);`);
  ok(a.r1.multi.length === 1 && !a.r1.fixed.length && JSON.stringify(a.t1) === '[400000,600000]', '1 같은 달 계산서가 여러 장이면 덮어쓰지 않고 알림 (예전: 160만 원이 됨)');
  ok(a.r2.made.length === 1 && JSON.stringify(a.t2) === '[1000000]', '2 정산 아이디 2개 → 명의자 계산서 1장 (합계)');
  ok(a.r2b.fixed.length === 1 && JSON.stringify(a.r2b.fixed[0].ids) === '["t1","t2"]' && JSON.stringify(a.t2b) === '[1100000]', '3 고칠 때 두 아이디 모두 「금액 바뀜」 알림에서 뺄 수 있게 ids 로');
  ok(a.r3.held.length === 1 && JSON.stringify(a.t3) === '[1100000]', '4 홈택스 대조 · 발행 완료 체크된 계산서는 고치지 않음');

  const M2 = rnd();
  const b = await ev(`var out = {}, M = '${M2}', mm = Number(M.slice(5, 7));
var D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), me = D[0], two = D[1];
var A = { name: '시험' }, rows = function (id) { return readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === id; }); };
var dr = function (id, own, amt) { return { id: id, name: 'x', ownerId: own, invoice: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1) }; };
var R = function (list) { return { summary: { drivers: list } }; };
// 5) 손으로 품목 2줄 적은 계산서 → 덮어쓰지 않음
var s = tiSuppliers_().filter(function (x) { return x.id === me.id; })[0];
appendObjs_(SH.TAXINV, [Object.assign({ id: 'TXm' + Math.random().toString(36).slice(2, 8) }, tiRow_({ month: M, date: M + '-28', supId: me.id, supDriverId: me.id, sup: s, buy: tiBuyer_(), items: [{ name: '용역비', qty: 1, price: 500000 }, { name: '유류 보조', qty: 1, price: 100000 }] }))]);
out.r5 = tiAutoClose_(A, M, R([dr('s1', me.id, 700000)])); out.t5 = rows(me.id).map(function (r) { return [tiNum_(r.total), r.i2name]; });
// 6) 0원이 되거나 명단에서 빠졌는데 계산서가 남음 → stale
out.r6 = tiAutoClose_(A, M, R([dr('t1', two.id, 300000)])); out.r6b = tiAutoClose_(A, M, R([dr('t1', two.id, 0)])); out.r6c = tiAutoClose_(A, M, R([]));
// 7) 앱 숨김 계산서는 고치되 「새 그림 저장」 알림 안 보냄
writeFields_(SH.TAXINV, rows(two.id)[0]._row, { pub: 'N' });
var n0 = readAll_(SH.PALERT).filter(function (x) { return x.driverId === two.id; }).length;
out.r7 = tiAutoClose_(A, M, R([dr('t1', two.id, 330000)])); out.a7 = readAll_(SH.PALERT).filter(function (x) { return x.driverId === two.id; }).length - n0;
// 8) 한 명에서 오류가 나도 나머지는 처리하고 errs 로 (me 의 계산서 날짜를 깨뜨림)
var M3 = '${rnd()}'.replace(/^20/, '19');
var s2 = tiSuppliers_().filter(function (x) { return x.id === me.id; })[0];
appendObjs_(SH.TAXINV, [Object.assign({ id: 'TXd' + Math.random().toString(36).slice(2, 8) }, tiRow_({ month: M3, date: M3 + '-28', supId: me.id, supDriverId: me.id, sup: s2, buy: tiBuyer_(), items: [{ md: stlDates_(M3, stlCfg_()).writeDate.slice(5), name: Number(M3.slice(5, 7)) + '월 용역비', qty: 1, price: 500000 }] }))]); /* (S645) 품목 월일도 자동 계산서와 같게 */
var bad = readAll_(SH.TAXINV).filter(function (r) { return r.month === M3 && r.supDriverId === me.id; })[0]; writeFields_(SH.TAXINV, bad._row, { date: '11/31' });
out.r8 = tiAutoClose_(A, M3, R([dr('s1', me.id, 600000), dr('t1', two.id, 200000)]));
out.t8 = readAll_(SH.TAXINV).filter(function (r) { return r.month === M3 && r.supDriverId === two.id; }).map(function (r) { return tiNum_(r.total); });
JSON.stringify(out);`);
  ok(b.r5.manual.length === 1 && JSON.stringify(b.t5) === '[[600000,"유류 보조"]]', '5 품목을 손으로 적은 계산서는 덮어쓰지 않음');
  ok(b.r6.made.length === 1 && b.r6b.stale.indexOf('x') >= 0 && b.r6c.stale.length === 2, '6 0원이 되거나 명단에서 빠졌는데 계산서가 남으면 알림');
  ok(b.r7.fixed.length === 1 && b.r7.fixed[0].alert === false && b.a7 === 0, '7 앱 숨김 계산서는 고치고 기사 알림은 안 보냄');
  ok(b.r8.errs.length === 1 && b.r8.made.length === 1 && JSON.stringify(b.t8) === '[200000]', '8 한 명 오류가 나도 나머지는 만들고 오류는 따로 알림');

  const M4 = rnd().replace(/^20/, '18');
  const c = await ev(`var out = {}, M = '${M4}', amt = 990000, oc = stlCompute_, oa = requireAdmin_, ot = tiAutoClose_;
var D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), me = D[0];
requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
stlCompute_ = function () { return { summary: { drivers: [{ id: 's1', name: me.name, ownerId: me.id, invoice: amt, supply: 900000, tax: 90000, net: 100 }], advAuto: [] }, slips: [] }; };
try {
  tiAutoClose_ = function () { throw new Error('공급받는자 사업자번호 확인'); };
  out.c1 = adm_stlClose('x', M, true); adm_stlClose('x', M, false); tiAutoClose_ = ot;
  out.c2 = adm_stlClose('x', M, true); adm_stlClose('x', M, false); amt = 880000; out.c3 = adm_stlClose('x', M, true);
  out.al = readAll_(SH.PALERT).filter(function (r) { return r.driverId === me.id && r.jobId === 'SL-' + M; }).map(function (r) { return r.text; });
} catch (e) { out.err = String(e.stack || e); }
tiAutoClose_ = ot; stlCompute_ = oc; requireAdmin_ = oa; JSON.stringify(out);`);
  ok(!c.err && c.c1.ok && c.c1.tiAuto && /사업자번호/.test(c.c1.tiAuto.error || ''), '9 자동 만들기가 실패하면 마감 결과에 오류를 담아 관리자에게 보임 ' + (c.err || ''));
  ok(c.c2 && c.c2.tiAuto.made.length === 1 && c.c3.tiAuto.fixed.length === 1, '10 다시 마감 → 새 금액으로 고침');
  ok(c.al && c.al.some((t) => /고쳤습니다/.test(t)) && !c.al.some((t) => /금액이 바뀌었습니다/.test(t)), '11 고친 기사는 「고쳤습니다」만 받고 「금액이 바뀌었습니다」는 안 받음');

  const M5 = rnd().replace(/^20/, '17');
  const d = await ev(`var out = {}, M = '${M5}', oc = stlResult_, oa = requireAdmin_;
var D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), two = D[1];
requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
stlResult_ = function () { return { summary: { drivers: [{ id: 'u1', name: two.name, ownerId: two.id, invoice: 600000, supply: 545455, tax: 54545 }, { id: 'u2', name: two.name, ownerId: two.id, invoice: 400000, supply: 363636, tax: 36364 }], dates: {} } }; };
try {
  out.m1 = adm_tiFromSettle('x', M, false); out.t1 = readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === two.id; }).map(function (r) { return tiNum_(r.total); });
  out.e = einvRows_(M).rows.map(function (r) { return [r.acct, r.ti && r.ti.total, r.ti && r.ti.base]; });
  out.m2 = adm_tiFromSettle('x', M, true, ['u2']); out.t2 = readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === two.id; }).map(function (r) { return tiNum_(r.total); });
} catch (e) { out.err = String(e.stack || e); }
stlResult_ = oc; requireAdmin_ = oa; JSON.stringify(out);`);
  ok(!d.err && JSON.stringify(d.t1) === '[1000000]', '12 정산에서 만들기도 명의자별 1장 ' + (d.err || ''));
  ok(d.e && d.e.every((x) => x[1] === 1000000 && x[2] === 1000000), '13 전자세금계산서 메뉴는 명의자 합계와 비교 (두 줄 다 「금액 다름」 안 됨)');
  ok(JSON.stringify(d.t2) === '[1000000]', '14 「정산 금액으로 고치기」를 한 아이디로 눌러도 명의자 합계로 (예전: 40만 원으로 줄어듦)');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
