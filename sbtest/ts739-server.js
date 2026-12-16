// S739 홈택스 대조: 대표자 · 상호 표시 + 엑셀의 상호 · 대표자로 짝짓기 (로컬 시험 서버 server3.js + seed.js · /__eval · 정산 결과는 바꿔 끼움)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, D = readAll_(SH.DRIVERS).filter(function (o) { return o.id && o.status === ST.ACTIVE; }), A = D[0], B = D[1], C = D[2], E = D[3];
writeFields_(SH.DRIVERS, A._row, { bizNo: '', bizName: '김용호', bizCeo: 'JIN YONGHU' });
writeFields_(SH.DRIVERS, B._row, { bizNo: '', bizName: '인정', bizCeo: '' });
writeFields_(SH.DRIVERS, C._row, { bizNo: '123-45-67890', bizName: '씨상회', bizCeo: '최대표' });
writeFields_(SH.DRIVERS, E._row, { bizNo: '', bizName: '김용호', bizCeo: '김용호' });
var dr = function (o, amt) { return { id: o.id, name: o.name, ownerId: o.id, invoice: amt, supply: Math.round(amt / 1.1), tax: amt - Math.round(amt / 1.1), bizNo: o.bizNo || '', bizName: '' }; };
var oc = stlResult_, oa = requireAdmin_;
requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
stlResult_ = function () { var A2 = readAll_(SH.DRIVERS).filter(function (o) { return o.id === A.id; })[0], B2 = readAll_(SH.DRIVERS).filter(function (o) { return o.id === B.id; })[0], C2 = readAll_(SH.DRIVERS).filter(function (o) { return o.id === C.id; })[0], E2 = readAll_(SH.DRIVERS).filter(function (o) { return o.id === E.id; })[0];
  var s = { drivers: [dr(A2, 1100000), dr(B2, 2200000), dr(C2, 3300000), dr(E2, 4400000)], dates: {} }; s.drivers[0].bizName = '김용호'; s.drivers[3].bizName = '김용호'; return { summary: s, slips: [] }; };
try {
  var rows = [
    { bizNo: '738-03-02972', co: '김용호', ceo: 'Jin Yonghu', date: '2026-11-30', approval: 'N1', total: 1100000 },
    { bizNo: '831-05-02372', co: '인정', ceo: B.name, date: '2026-11-30', approval: 'N2', total: 2200000 },
    { bizNo: '1234567890', co: '딴이름', ceo: '딴사람', date: '2026-11-30', approval: 'N3', total: 3300000 },
    { bizNo: '999-99-99999', co: '모르는상회', ceo: '모름', date: '2026-11-30', approval: 'N4', total: 777 } ];
  var r = stlTaxCheck_('x', '2026-11', rows, true), by = {}; r.rows.forEach(function (x) { by[x.id] = x; });
  out.A = by[A.id]; out.B = by[B.id]; out.C = by[C.id]; out.E = by[E.id]; out.un = r.unmatched;
  var L = adm_einvList('x', '2026-11'); var lb = {}; (L.rows || []).forEach(function (x) { lb[x.acct] = x; });
  out.lA = lb[A.id] && lb[A.id].ceo; out.lB = lb[B.id] && lb[B.id].ceo; out.lok = L.ok;
} catch (e) { out.err = String(e.stack || e); }
stlResult_ = oc; requireAdmin_ = oa; JSON.stringify(out);`);
  if (a.err) console.log(a.err);
  ok(a.A && a.A.status === '완료' && a.A.ht[0].how === '대표자 · 상호' && a.A.ceo === 'JIN YONGHU' && a.A.co === '김용호', '1 사업자번호 없어도 상호 + 영문 대표자(대소문자 달라도)로 짝 · 같은 상호 다른 대표자(김용호)와 헷갈리지 않음');
  ok(a.E && a.E.status === '미발행', '2 상호만 같고 대표자가 다른 기사는 짝 안 됨');
  ok(a.B && a.B.status === '완료' && a.B.ceo && a.B.ht[0].co === '인정', '3 대표자 칸이 비면 기사 이름을 대표자로');
  ok(a.C && a.C.status === '완료' && a.C.ht[0].how === '사업자번호' && a.C.ht[0].co === '딴이름' && a.C.co === '씨상회', '4 사업자번호가 맞으면 그것으로 · 홈택스 상호 · 대표자를 같이 돌려줌 (화면에서 다른 칸 표시)');
  ok(a.un && a.un.length === 1 && a.un[0].co === '모르는상회', '5 짝 없는 계산서는 따로');
  ok(a.lok && a.lA === 'JIN YONGHU' && !!a.lB, '6 발행 체크 명단에 대표자(비면 이름)');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
