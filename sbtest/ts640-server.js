// S640 서버 동작 (로컬 시험 서버 server3.js + seed.js · /__eval): 새로 만듦 · 같은 금액 그대로 · 다른 금액 고침+알림(앱 숨김 · 비고 유지) · 국세청 등록은 못 고침 · 사업자번호 없음 · 마감 → 풀기 → 다시 마감
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const mo = '2025-0' + (1 + Math.floor(Math.random() * 8)), mo2 = '2024-0' + (1 + Math.floor(Math.random() * 8));
  const a = await ev(`var out = {}, M = '${mo}';
var D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), me = D[0], other = D[1];
writeFields_(SH.DRIVERS, me._row, { tiOn: 'Y', bizNo: '1234567890', bizName: '시험상회' }); writeFields_(SH.DRIVERS, other._row, { tiOn: '' });
var mk = function (amt) { return { summary: { drivers: [{ id: me.id, name: me.name, ownerId: me.id, invoice: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1) }, { id: other.id, name: other.name, ownerId: other.id, invoice: 500000, supply: 454545, tax: 45455 }] } }; };
var A = { name: '시험' }, mine = function () { return readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === me.id; }); };
out.r1 = tiAutoClose_(A, M, mk(1100000)); out.n1 = mine().length; out.tot1 = tiNum_(mine()[0].total);
out.other = readAll_(SH.TAXINV).filter(function (r) { return r.month === M && r.supDriverId === other.id; }).length;
out.r2 = tiAutoClose_(A, M, mk(1100000));
writeFields_(SH.TAXINV, mine()[0]._row, { pub: 'N', note: '비고X' });
out.r3 = tiAutoClose_(A, M, mk(1210000)); var r = mine()[0]; out.t3 = [tiNum_(r.total), r.pub, r.note, mine().length];
out.al = readAll_(SH.PALERT).filter(function (x) { return x.driverId === me.id && x.text.indexOf('1,100,000원 → 1,210,000원') >= 0; }).length;
writeFields_(SH.TAXINV, r._row, { nts: '등록' }); out.r4 = tiAutoClose_(A, M, mk(1320000)); out.t4 = tiNum_(mine()[0].total);
writeFields_(SH.DRIVERS, me._row, { bizNo: '' }); out.r5 = tiAutoClose_(A, '${mo2}', mk(1000000)); writeFields_(SH.DRIVERS, me._row, { bizNo: '1234567890' });
JSON.stringify(out);`);
  ok(a.r1.made.length === 1 && a.n1 === 1 && a.tot1 === 1100000, '1 역발행 기사 계산서 새로 만듦 (정산서 발행 금액)');
  ok(a.other === 0, '2 역발행 기사가 아니면 만들지 않음');
  ok(!a.r2.made.length && !a.r2.fixed.length, '3 같은 금액이면 그대로 (두 장 안 만듦)');
  ok(a.r3.fixed.length === 1 && a.t3[0] === 1210000 && a.t3[1] === 'N' && a.t3[2] === '비고X' && a.t3[3] === 1, '4 금액이 바뀌면 새 금액으로 고침 · 앱 숨김 · 비고 그대로');
  ok(a.al === 0, '5 앱에 숨긴 계산서를 고치면 기사 알림은 안 보냄 (S642 · 예전: 볼 수 없는 계산서의 그림 저장 알림)');
  ok(a.r4.held.length === 1 && a.t4 === 1210000, '6 국세청 등록된 계산서는 고치지 않고 알려 줌');
  ok(a.r5.noBiz.length === 1, '7 사업자번호 없으면 못 만든다고 알려 줌');
  const mo3 = '2023-0' + (1 + Math.floor(Math.random() * 8));
  const b = await ev(`var out = {}, M = '${mo3}', amt = 990000, oc = stlCompute_, oa = requireAdmin_;
requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
stlCompute_ = function () { return { summary: { drivers: [{ id: 'd1', name: '김기사', ownerId: 'd1', invoice: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1), net: 100 }], advAuto: [] }, slips: [] }; };
try { out.c1 = adm_stlClose('x', M, true); adm_stlClose('x', M, false); amt = 880000; out.c2 = adm_stlClose('x', M, true);
 out.ti = readAll_(SH.TAXINV).filter(function (r) { return r.month === M; }).map(function (r) { return tiNum_(r.total); });
 out.fx = readAll_(SH.PALERT).filter(function (r) { return r.driverId === 'd1' && r.text.indexOf('990,000원 → 880,000원으로 고쳤') >= 0; }).length;
} catch (e) { out.err = String(e.stack || e); }
stlCompute_ = oc; requireAdmin_ = oa; JSON.stringify(out);`);
  ok(!b.err && b.c1.tiAuto.made.length === 1, '8 마감하면 계산서 자동으로 만듦 ' + (b.err || ''));
  ok(b.c2 && b.c2.tiAuto.fixed.length === 1 && JSON.stringify(b.ti) === '[880000]', '9 풀었다가 다시 마감 → 새 금액으로 고침 (한 장)');
  ok(b.fx >= 1, '10 다시 마감으로 고친 기사에게 「세금계산서를 고쳤습니다」 알림');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
