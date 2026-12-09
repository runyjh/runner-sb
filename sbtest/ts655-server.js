// S655 Codex 지적 반영: 피크 구간을 날짜 순으로 (다음 달 파일에 이번 달 날짜가 있어도 가장 가까운 구간이 「다가오는 피크」) · 많은 줄도 빠르게
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {};
  var add = function (per, d) { appendObj_(SH.RPK, { key: d + '|강서1|527B', period: per, date: d, wave: '(야간W1)', camp: '강서1', code: '527B', qty: '50', file: per + '.xlsx', uploadedAt: '2026-12-09 09:00:00', by: '시험' }); };
  ['2098-02-20', '2098-02-21'].forEach(function (d) { add('2098-02', d); });
  ['2098-02-10', '2098-02-11', '2098-03-05'].forEach(function (d) { add('2098-03', d); });
  rpfBump_();
  var m = pkMap_(true); out.periods = m.periods.filter(function (p) { return p.from.slice(0, 4) === '2098'; }); out.cur = m.cur;
  var big = []; for (var i = 0; i < 20000; i++) big.push('2098-05-' + ('0' + (1 + i % 28)).slice(-2));
  var t0 = Date.now(); out.big = pkSegs_(big); out.ms = Date.now() - t0;
  JSON.stringify(out);`);
  ok(JSON.stringify(a.periods.map((p) => p.from)) === JSON.stringify(['2098-02-10', '2098-02-20', '2098-03-05']), '1 구간은 날짜 순 ' + JSON.stringify(a.periods));
  ok(a.cur && a.cur.from === '2098-02-10' && a.cur.period === '2098-03', '2 다가오는 피크는 가장 가까운 구간 (다음 달 파일이어도) ' + JSON.stringify(a.cur));
  ok(a.big.length === 1 && a.big[0].from === '2098-05-01' && a.big[0].to === '2098-05-28' && a.ms < 500, '3 2만 줄도 빠르게 ' + a.ms + 'ms');
})().catch((e) => { console.log('ERR', e.message); process.exitCode = 1; });
