// S639 기사앱 첫 화면 「다음 출근」 카드 — 폰 날짜(받을 달)와 서버 날짜(그릴 날)가 달을 넘어 어긋나면 「불러오는 중…」에 멈추던 것
// → 그 달에 내일이 없으면 서버 날짜의 달로 한 번 더 받음 · 그래도 없으면 「내 스케줄에서 확인해 주세요」
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
const ld = F.fnSrc(src, 'function hmLoad(');
ok(/return false;/.test(F.fnSrc(src, 'function hmPaint(r) {').split('\n')[2] || ''), '1 그릴 날이 그 달에 없으면 hmPaint 가 false 를 돌려줌');
const ymdOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pddOf = (today) => { const p = String(today || '').split('-'); return p.length === 3 ? ymdOf(new Date(+p[0], +p[1] - 1, +p[2] + 1)) : ''; };
const days = (m, n) => Array.from({ length: n }, (_, i) => m + '-' + String(i + 1).padStart(2, '0'));
(async () => {
  const run = async (phone, today, has2) => {
    const D = F.dom(), calls = [], painted = [];
    const RealDate = Date;
    const FakeDate = function (...a) { return a.length ? new RealDate(...a) : new RealDate(phone); };
    const base = { Date: FakeDate, ymdOf, pddOf, hmSeq: 0, CAMP_ROTS: null, $: D.$,
      document: { getElementById: (id) => D.$('#' + id) },
      store: { get: () => 'tok' }, TOKEN: 'k', menuBlocked: () => false,
      hmPaint: (r) => { if (!r.dates.includes(pddOf(r.today))) return false; painted.push(r.month); },
      api: (fn, tok, m) => { calls.push(m); const dates = m === '2026-12' ? days('2026-12', 31) : (has2 ? days('2027-01', 31) : []); return Promise.resolve({ ok: true, today, month: m, dates }); } };
    D.$('#hmDayR').innerHTML = '불러오는 중…';
    F.run(ld + '\nhmLoad();', base);
    await F.tick(30);
    return { calls, painted, txt: D.$('#hmDayR').innerHTML };
  };
  // 폰은 12-30 밤 → 12월을 받음 · 서버는 이미 12-31 → 그릴 날 1-01 은 12월에 없음
  const a = await run('2026-12-30T23:59:30', '2026-12-31', true);
  ok(a.calls.join(',') === '2026-12,2027-01', '2 서버 날짜의 달(1월)로 한 번 더 받음: ' + a.calls.join(','));
  ok(a.painted.join(',') === '2027-01', '3 두 번째 자료로 카드를 그림');
  const b = await run('2026-12-30T23:59:30', '2026-12-31', false);
  ok(b.calls.length === 2 && /내 스케줄에서 확인해 주세요/.test(b.txt), '4 그래도 없으면 「불러오는 중…」에 멈추지 않음: ' + b.txt);
  const c = await run('2026-12-08T14:00:00', '2026-12-08', true);
  ok(c.calls.join(',') === '2026-12' && c.painted.length === 1, '5 보통 때는 한 번만 받음 (그대로)');
  ok.end();
})();
