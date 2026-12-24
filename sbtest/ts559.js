// S559 (대표 규칙 12-05: 「용차 업체가 들어가면 수행률은 보존」): 올인원 이슈 화면 「노선 수행률」 — 대체가 외부용차(용차업체)인 이슈를 「뺀 회전」으로 세던 것 → 수행으로 봄
//   등록 창 안내(「우리 기사 · 용차업체가 뛰면 수행률 유지」)와 같게. 대체 없음(쿠친 · 캠프 반납 · 없음)은 그대로 뺀 회전.
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const src = F.read(root, 'Admin.html'), ok = F.report();
const fn = F.fnSrc(src, '  function renderIssuePerf() {') || F.fnSrc(src, '  function renderIssuePerf(');
const keepLine = (/\n\s*const IS_KEEP = [^\n]+/.exec(src) || [''])[0];
ok(!!fn, '노선 수행률 코드를 찾음'); if (!fn) ok.end();
const run = (sub) => { const D = F.dom();
  const base = { $: D.$, IS: { from: '2026-12-01', to: '2026-12-10', ruleFrom: '2026-11-01', today: '2026-12-10', drivers: [{ id: 'd1', name: '기사', camp: '군포1캠프', campId: 'c1', baseRoute: '200A' }], list: [{ driverId: 'd1', date: '2026-12-03', end: '2026-12-03', result: '미입차', sub, kind: '개인사정' }] },
    IS_OURS: (s) => s === '업체백업' || s === '품앗이', isFixedBase: () => true, isCampRots: () => ['D1', 'D2', 'F3'], isUnits: () => ({ '200A': ['D1', 'D2', 'F3'] }), isNormRot: () => [],
    isDays: (a, b) => { const o = []; for (let d = new Date(a + 'T00:00:00Z'); d <= new Date(b + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) o.push(d.toISOString().slice(0, 10)); return o; },
    isMd0: (d) => d.slice(5), esc: (v) => String(v), shortCampSafe: (c) => c, isKc: (k) => k, isYmd: () => '2026-12-10' };
  F.run('const IS_OURS = scope.IS_OURS;' + keepLine + ';' + (F.fnSrc(src, 'function isDrvAt(') || '') + fn + '; renderIssuePerf();', base); return D.$('#isPerf').innerHTML; };
let h = run('외부용차');
ok(/class="big">100%</.test(h) && /뺀 0회전/.test(h), '대체 = 용차업체(외부용차): 수행률 100% · 뺀 회전 0 — ' + (h.match(/class="big">[^<]+/) || [''])[0]);
ok(/용차업체\) 3회전\(수행으로 봄\)/.test(h), '「대체 투입(업체백업·품앗이·용차업체) 3회전(수행으로 봄)」으로 적힘');
h = run('품앗이');
ok(/class="big">100%</.test(h) && /3회전\(수행으로 봄\)/.test(h), '대체 = 품앗이: 예전 그대로 수행');
h = run('캠프 반납');
ok(/class="big">90%</.test(h) && /뺀 3회전/.test(h), '대체 없음(캠프 반납): 예전 그대로 뺀 회전 3 · 90%');
h = run('쿠친');
ok(/뺀 3회전/.test(h), '쿠친: 예전 그대로 뺀 회전');
ok.end();
