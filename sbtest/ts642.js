// S642 기사앱 화면 고침: ① 말일 「이번 달 근무 · 휴무」를 이번 달 자료로 ② 새 자료가 오면 다음 출근 카드도 다시 그림 ③ 마이페이지 「서류 올리기」가 찾는 items · labels 같이 받음 ④ 로그아웃 때 카드 비움 · 스케줄 메뉴 꺼지면 카드 숨김
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
const ymdOf = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pddOf = (today) => { const p = String(today || '').split('-'); return p.length === 3 ? ymdOf(new Date(+p[0], +p[1] - 1, +p[2] + 1)) : ''; };
const days = (m, n) => Array.from({ length: n }, (_, i) => m + '-' + String(i + 1).padStart(2, '0'));
(async () => {
  const paint = F.fnSrc(src, 'function hmPaint(r) {'), stat = F.fnSrc(src, 'function hmStat(r, tm) {');
  const run = async (today, month) => {
    const D = F.dom(), calls = [];
    const cellsOf = (m) => { const c = {}; days(m, 28).forEach((x, i) => { c[x] = m === '2026-12' ? (i % 5 === 4 ? '휴무' : '408A') : (i === 0 ? '408A' : ''); }); return c; };
    const sched = (m) => ({ ok: true, today, month: m, dates: days(m, 31), cells: cellsOf(m) });
    const base = { ymdOf, pddOf, hmSeq: 1, $: D.$, DOWK: '일월화수목금토', PMI: '', TOKEN: 'k', store: { get: () => 'tok' },
      schIdsOf: () => [], schOwn: (v) => v, planOf: () => null, pmOfDay: () => [], brAt: () => '', schParts: () => null, schParse: (v) => ({ raw: v }), cpAt: () => '', dselCodes: () => '',
      scWeekEnd: () => '9999', escH: (s) => s, htSync: () => {}, schWork: (w) => !!w,
      api: (fn, tok, m) => { calls.push(m); return Promise.resolve(sched(m)); } };
    F.run(paint + '\n' + stat + '\nhmPaint(' + JSON.stringify(sched(month)) + ');', base);
    await F.tick(30);
    return { calls, work: D.$('#hmWork').textContent, off: D.$('#hmOff').textContent };
  };
  const a = await run('2026-12-31', '2027-01');
  ok(a.calls.join(',') === '2026-12' && a.work === '23일' && a.off === '5일', '1 말일: 이번 달(12월) 자료를 받아 근무 23일 · 휴무 5일 (예전: 1월 1일 · 0일): ' + a.calls.join(',') + ' ' + a.work + ' ' + a.off);
  const b = await run('2026-12-08', '2026-12');
  ok(!b.calls.length && b.work === '23일', '2 보통 날은 받은 자료 그대로 (한 번 더 안 받음)');
  ok(/home: \(\) => \{[^\n]*hmLoad\(\)/.test(src), '3 새 자료가 오면(swrRefresh) 홈의 다음 출근 카드도 다시 그림');
  const my = F.fnSrc(src, 'function openMyPage() {');
  ok(/BIBA\.items = q\.items/.test(my) && /BIBA\.labels = q\.labels/.test(my), '4 마이페이지가 배번호 items · labels 도 새로 받음 (「서류 올리기」 반응)');
  ok(/function myReset\(\) \{\n    try \{ hmReset\(\); \}/.test(src) && /function hmReset\(\) \{\n    hmSeq\+\+;/.test(src), '5 로그아웃 때 다음 출근 카드 비우고 받는 중이던 답 버림');
  ok(/menuBlocked\('sched', true\)\) \{ const hb = document\.getElementById\('hmDay'\); if \(hb\) hb\.classList\.add\('hidden'\)/.test(F.fnSrc(src, 'function menuOffSet(list) {')), '6 스케줄 메뉴가 꺼지면 다음 출근 카드 숨김');
  ok.end();
})();
