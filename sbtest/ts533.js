// S533: 기사앱 홈 피크 띠 「내 노선 예상 물량 · 가장 많은 날」 — 피크 기간이 두 달에 걸치면(연말 12/29 ~ 1/2 · 명절) 시작 달 스케줄만 받아 세어, 뒤 달에 더 많은 날이 있어도 앞 달 날짜가 「가장 많은 날」로 나오고 뒤 달로 넘어가면 물량이 아예 안 나오던 것 → 뒤 달도 받아 셈
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ix = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
const ok = F.report();
const src = F.fnSrc(ix, 'function loadPeakHome()');
ok(src.length > 200, '코드 조각: 홈 피크 띠');
const pad = (n) => (n < 10 ? '0' : '') + n;
const run = async (cur, today, qty, opt) => {
  const D = F.dom(), o = opt || {};
  const B = { $: D.$, calls: [], store: { get: () => 'T' }, TOKEN: 'k', DOWK: ['일', '월', '화', '수', '목', '금', '토'], escH: (x) => String(x), CAMP_ROTS: null,
    ymdOf: (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
    loadPeak: () => Promise.resolve({ cur, today }),
    peakOfDay: (r, d) => (r.m === d.slice(0, 7) && qty[d] ? [{ code: '200A', qty: qty[d] }] : []) };
  B.api = (fn, tok, m) => new Promise((res, rej) => { B.calls.push({ fn, m, res, rej }); });
  F.run(src + '\n scope.loadPeakHome = loadPeakHome;', B);
  const box = D.$('#pkBan'); B.loadPeakHome(); await F.tick(10);
  const dates = (m) => { const out = []; for (let i = 1; i <= 31; i++) out.push(m + '-' + pad(i)); return out; };
  const order = o.rev ? B.calls.slice().reverse() : B.calls.slice();
  for (const c of order) { if (o.fail === c.m) c.rej(new Error('끊김')); else c.res({ ok: true, m: c.m, dates: dates(c.m) }); await F.tick(10); }
  return { B, box, months: B.calls.map((c) => c.m).join(','), html: box.innerHTML };
};
(async () => {
  const one = { period: '2026-12', from: '2026-12-05', to: '2026-12-09' };
  let t = await run(one, '2026-12-04', { '2026-12-06': 300, '2026-12-07': 1346 });
  ok(t.months === '2026-12', '한 달 안의 피크: 그 달만 받음 (지금 ' + t.months + ')');
  ok(/가장 많은 날 <strong>12\/7 \(월\) 200A 1,346건/.test(t.html) && t.box.dataset.day === '2026-12-07', '한 달 안의 피크: 가장 많은 날이 맞음');
  const two = { period: '2026-12', from: '2026-12-29', to: '2027-01-02' };
  const q = { '2026-12-30': 500, '2027-01-01': 900 };
  t = await run(two, '2026-12-27', q);
  ok(t.months === '2026-12,2027-01', '두 달에 걸친 피크: 두 달 스케줄을 모두 받음 (지금 ' + t.months + ')');
  ok(/가장 많은 날 <strong>1\/1 \(금\) 200A 900건/.test(t.html) && t.box.dataset.day === '2027-01-01', '두 달에 걸친 피크: 뒤 달의 더 많은 날이 「가장 많은 날」 (지금 ' + (t.html.match(/<strong>[^<]*/) || [''])[0] + ')');
  t = await run(two, '2026-12-27', q, { rev: true });
  ok(t.box.dataset.day === '2027-01-01', '답이 거꾸로 와도 같은 날');
  t = await run(two, '2026-12-27', { '2026-12-30': 900, '2027-01-01': 500 });
  ok(t.box.dataset.day === '2026-12-30', '앞 달이 더 많으면 앞 달 날짜');
  t = await run(two, '2026-12-27', { '2026-12-30': 700, '2027-01-01': 700 }, { rev: true });
  ok(t.box.dataset.day === '2026-12-30', '물량이 같으면 앞 날짜(답 순서와 상관없이)');
  t = await run(two, '2027-01-01', q);
  ok(t.months === '2027-01', '뒤 달로 넘어간 뒤: 지난 달은 받지 않고 이번 달을 받음 (지금 ' + t.months + ')');
  ok(/가장 많은 날 <strong>1\/1 \(금\) 200A 900건/.test(t.html), '뒤 달로 넘어간 뒤에도 물량이 나옴');
  t = await run(two, '2026-12-27', q, { fail: '2027-01' });
  ok(t.box.dataset.day === '2026-12-30', '뒤 달을 못 받으면 받은 달로만 (오류 없이)');
  t = await run(two, '2027-01-03', q);
  ok(t.box._cls.has('hidden') && t.months === '', '피크가 끝나면 띠를 숨김');
  ok.end();
})();
