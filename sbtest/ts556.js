// S556: 기사앱 품앗이 확인 카드 — 일감을 취소한 뒤 같은 날 다시 맡기면 두 일감이 한 카드에 묶이는데,
//   카드 · [내용 보기]가 맨 앞(취소된 일감)을 열어 새 일감을 마감 · 취소 · 수정할 길이 없고 단가 · 입차시간도 취소된 일감 것이 보이던 것
//   → 살아 있는 일감(모집 중 · 협의중 → 배차 확정 → 맨 앞) 것으로. 받은 일감 카드도 확정 → 지원해 둔 것 → 맨 앞.
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const src = F.read(root, 'Index.html'), ok = F.report();
const posted = F.fnSrc(src, '  function pmPostedCard(js) {'), applied = F.fnSrc(src, '  function pmAppliedCard(js) {');
ok(!!posted && !!applied, '맡긴 · 받은 일감 카드 코드를 찾음');
if (!posted || !applied) ok.end();
const base = () => ({ escH: (v) => String(v == null ? '' : v), pmCodeLab: (rs) => ({ head: rs[0], labs: rs }), pmDay: (d) => d, pddTag: () => '', PM_KIND: {}, PM_STL: { '취소': '취소된 일감' }, PKX: {}, telOf: (v) => v, pmCodesJoin: (a) => a.join(','), won: (n) => n + '원' });
const P = (js) => { const b = base(); F.run(posted + '; scope.f = pmPostedCard;', b); return b.f(js); };
const A = (js) => { const b = base(); F.run(applied + '; scope.f = pmAppliedCard;', b); return b.f(js); };
const ids = (h) => [...new Set((h.match(/data-pjd="([^"]+)"/g) || []).map((x) => x.slice(10, -1)))].join(',');
const J = (id, raw, o) => Object.assign({ id, rawStatus: raw, status: raw, route: '200AB', date: '2026-12-08', kind: '야간', camp: '군포1캠프', price: 1300, time: '', apps: [] }, o || {});
// 맡긴 일감
let h = P([J('OLD', '취소', { price: 1100, time: '01:00' }), J('NEW', '모집 중', { price: 1300, time: '02:30' })]);
ok(ids(h) === 'NEW', '취소 + 다시 맡긴 묶음: 카드 · [내용 보기]가 새 일감을 엶 — 실제: ' + ids(h));
ok(/1300원/.test(h) && !/1100원/.test(h), '단가도 새 일감 것');
ok(/입차 02:30/.test(h) && !/입차 01:00/.test(h), '입차시간도 새 일감 것');
ok(/취소된 일감/.test(h) && /지원 없음/.test(h), '코드 칸(취소된 일감 · 지원 없음)은 예전 그대로 둘 다 보임');
h = P([J('OLD', '취소'), J('DONE', '배차 확정', { acceptedName: '기사1' })]);
ok(ids(h) === 'DONE', '취소 + 배차 확정 묶음: 확정된 일감을 엶 — 실제: ' + ids(h));
h = P([J('A', '모집 중', { route: '200A' }), J('B', '모집 중', { route: '200B' })]);
ok(ids(h) === 'A', '모두 모집 중이면 예전 그대로 맨 앞');
h = P([J('X', '취소')]);
ok(ids(h) === 'X', '취소된 것뿐이면 예전 그대로 그 일감');
// 받은 일감
h = A([J('OLD', '취소', { myApp: '미선정', price: 1100 }), J('NEW', '모집 중', { myApp: '지원', price: 1300 })]);
ok(ids(h) === 'NEW', '받은 일감: 지원해 둔 새 일감을 엶 — 실제: ' + ids(h));
h = A([J('AP', '모집 중', { myApp: '지원', route: '200A' }), J('OK', '배차 확정', { myApp: '확정', accepted: true, route: '200B' })]);
ok(ids(h) === 'OK', '받은 일감: 확정된 것이 있으면 예전 그대로 그것');
h = A([J('N1', '모집 마감', { myApp: '미선정' })]);
ok(ids(h) === 'N1', '받은 일감: 하나뿐이면 예전 그대로');
ok.end();
