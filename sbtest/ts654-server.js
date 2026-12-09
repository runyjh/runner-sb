// S654 피크데이: 한 파일에 떨어진 피크 주가 둘이면 구간을 나눔 (예전: 처음~끝 사이가 전부 🔥)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {};
  out.s0 = pkSegs_(['2099-01-03', '2099-01-01', '2099-01-02', '2099-01-02', '2099-01-21', '2099-01-20', '2099-02-01']);
  out.s1 = pkSegs_(['2099-01-31', '2099-02-01']);
  var add = function (d, code, q) { appendObj_(SH.RPK, { key: d + '|강서1|' + code, period: '2099-01', date: d, wave: '(야간W1)', camp: '강서1', code: code, qty: String(q), file: 't.xlsx', uploadedAt: '2026-12-09 09:00:00', by: '시험' }); };
  ['2098-12-29', '2098-12-30', '2099-01-02', '2099-01-03', '2099-01-20', '2099-01-21'].forEach(function (d) { add(d, 'TOTAL', 100); add(d, '527B', 50); });
  rpfBump_();
  var m = pkMap_(true); out.periods = m.periods.filter(function (p) { return p.period === '2099-01'; }); out.cur = m.cur; out.q = Object.keys(m.q).filter(function (d) { return d.slice(0, 4) >= '2098'; }).sort();
  JSON.stringify(out);`);
  ok(JSON.stringify(a.s0) === JSON.stringify([{ from: '2099-01-01', to: '2099-01-03' }, { from: '2099-01-20', to: '2099-01-21' }, { from: '2099-02-01', to: '2099-02-01' }]), '1 날짜가 끊기면 구간을 나눔 (같은 날 겹침 · 순서 뒤섞임 OK) ' + JSON.stringify(a.s0));
  ok(JSON.stringify(a.s1) === JSON.stringify([{ from: '2099-01-31', to: '2099-02-01' }]), '2 달이 바뀌어도 이어진 날은 한 구간');
  ok(JSON.stringify(a.periods) === JSON.stringify([{ period: '2099-01', from: '2098-12-29', to: '2098-12-30' }, { period: '2099-01', from: '2099-01-02', to: '2099-01-03' }, { period: '2099-01', from: '2099-01-20', to: '2099-01-21' }]), '3 기사 앱 · 관리자 달력에 넘기는 피크 기간도 구간별 ' + JSON.stringify(a.periods));
  ok(!a.periods.some((p) => '2099-01-10' >= p.from && '2099-01-10' <= p.to), '4 두 주 사이(1/10)는 피크가 아님');
  ok(a.cur && a.cur.from <= '2098-12-29', '5 다가오는 피크(cur)는 첫 구간 ' + JSON.stringify(a.cur));
  ok(a.q.length === 6, '6 날짜별 예상 물량은 그대로 ' + a.q.length);
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
