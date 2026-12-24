// (S867) 올인원 이슈 화면 「노선 수행률」: 캠프에 「회전 바뀌는 날」(S845)을 넣으면 바뀌기 전 날짜도 앞으로 도는 회전 모두로 세던 것
//   (2회전 캠프에 「2099-01-01 부터 D1,D2,F3」 → 그 전 달도 하루 3회전으로 계획 · 뺀 회전을 셈) → 날짜마다 그날 도는 회전으로
//  사용: node sbtest/ts867.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const adm = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Admin.html');
const cut = (a, b) => { const i = adm.indexOf(a), j = adm.indexOf(b, i); return i > 0 && j > i ? adm.slice(i, j) : ''; };
const rot = cut('  function rotListOf(v) {', '  const shortCamp = (n) =>'), help = cut("  const isDays = (a, b) =>", '  function renderIssuePerf() {').replace(/\n  (?:\$|\$\$)\([^\n]*addEventListener[\s\S]*$/, '\n');
const h1 = cut('  const isDays = (a, b) =>', '  const isUnsetOf'), h2 = cut('  const IS_OURS = ', '  /** 결과 탭 이름'), h3 = cut("  const IS_ROTS = ['D1', 'D2', 'F3'];", '  const isFixedBase = '), h4 = F.line(adm, /\n  const isFixedBase = [^\n]*\n/), h5 = F.fnSrc(adm, 'function isDrvAt(') || '';
const fn = F.fnSrc(adm, 'function renderIssuePerf() {');
ok(!!rot && !!h1 && !!h2 && !!h3 && !!h4 && !!fn, '수행률 계산 코드를 찾음');
function world(camps, list) {
  const D = F.dom();
  const B = { $: D.$, Date, Math, Object, String, Number, Array, Map, isYmd: (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), isMd0: (s) => s, esc: (s) => String(s), isKc: (s) => String(s), shortCampSafe: (s) => String(s),
    IS: { from: '2026-12-01', to: '2026-12-10', ruleFrom: '2026-01-01', today: '2026-12-31', camps, list, drivers: [{ id: 'd1', name: '기사0', campId: 'c1', camp: '가캠프', baseRoute: '410A' }] } };
  F.run(rot + h1 + h2 + h3 + h4 + h5 + fn + '\nrenderIssuePerf();', B);
  const h = D.$('#isPerf').innerHTML, m = /계획 ([\d,]+)회전 · 뺀 (\d+)회전/.exec(h) || [];
  return { plan: Number(String(m[1] || '').replace(/,/g, '')), lost: Number(m[2]), h };
}
// 1 2회전 캠프 · 먼 뒷날부터 3회전 예약 → 12월 10일치 계획은 20회전 (예전 30) · 하루 미입차는 2회전 (예전 3)
let w = world([{ id: 'c1', rot: 'D1,D2', rotPlan: '2099-01-01 D1,D2,F3' }], [{ driverId: 'd1', date: '2026-12-03', end: '', result: '미입차', sub: '', kind: '질병', cut: '' }]);
ok(w.plan === 20, '1a 바뀌기 전 기간의 계획 = 하루 2회전 × 10일 = 20 (' + w.plan + ')');
ok(w.lost === 2, '1b 하루 미입차 = 그날 도는 2회전만 뺌 (' + w.lost + ')');
// 2 물량조율로 그날 안 도는 F3 를 뺐다고 적혀도 세지 않음 · D2 는 1회전
w = world([{ id: 'c1', rot: 'D1,D2', rotPlan: '2099-01-01 D1,D2,F3' }], [{ driverId: 'd1', date: '2026-12-03', end: '', result: '물량조율', sub: '', kind: '물량조율', cut: 'F3' }, { driverId: 'd1', date: '2026-12-04', end: '', result: '물량조율', sub: '', kind: '물량조율', cut: 'D2' }]);
ok(w.plan === 20 && w.lost === 1, '2 물량조율: 그날 도는 회전만 뺀 것으로 (계획 ' + w.plan + ' · 뺀 ' + w.lost + ')');
// 3 바뀌는 날을 걸친 기간: 앞 5일은 2회전 · 뒤 5일은 3회전
w = world([{ id: 'c1', rot: 'D1,D2', rotPlan: '2026-12-06 D1,D2,F3' }], [{ driverId: 'd1', date: '2026-12-05', end: '2026-12-06', result: '미입차', sub: '', kind: '질병', cut: '' }]);
ok(w.plan === 25 && w.lost === 5, '3 바뀌는 날을 걸치면 날짜마다 (계획 ' + w.plan + ' = 5×2 + 5×3 · 뺀 ' + w.lost + ' = 2 + 3)');
// 4 예약이 없는 캠프는 예전 그대로
w = world([{ id: 'c1', rot: 'D1,D2,F3' }], [{ driverId: 'd1', date: '2026-12-03', end: '', result: '물량조율', sub: '', kind: '물량조율', cut: 'D2' }]);
ok(w.plan === 30 && w.lost === 1, '4 예약 없는 캠프는 예전 그대로 (계획 ' + w.plan + ' · 뺀 ' + w.lost + ')');
ok.end();
