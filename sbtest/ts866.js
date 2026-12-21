// (S866) 기사앱 품앗이: 코드를 모두 뺀 카드의 정보 창 [품앗이 지원하기]가 아무 안내 없이 닫히기만 하던 것 → 「코드를 먼저 골라 주세요」 안내
//  사용: node sbtest/ts866.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const idx = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Index.html');
const fn = F.fnSrc(idx, 'function pmApplyGrp(k) {');
ok(!!fn, '카드에서 고른 코드 지원 코드를 찾음');
function world(sel) {
  const log = [];
  const B = { PMT: { jobs: [{ id: 'J1', grp: 'G', route: '527A' }, { id: 'J2', grp: 'G', route: '527B' }] }, pmSel: sel, pmCanTake: () => true, toast: (m) => log.push('toast:' + m), pmCodeLab: () => ({ head: '527', labs: ['A', 'B'] }), pmQtyNum: () => 0,
    pmAsk: () => { log.push('ask'); return new Promise(() => {}); }, pmAskMany: () => { log.push('ask'); return new Promise(() => {}); } };
  F.run(fn + '\nscope.go = pmApplyGrp;', B);
  try { B.go('G'); } catch (e) { log.push('ask'); }
  return log;
}
let L = world({ J1: false, J2: false });
ok(L.length === 1 && /^toast:.*코드/.test(L[0]), '고른 코드가 없으면 안내가 뜸 (' + (L[0] || '아무 반응 없음') + ')');
L = world({});
ok(!L.some((x) => /^toast:.*먼저 골라/.test(x)), '코드를 골라 두었으면 안내 없이 예전대로 지원 확인으로 감');
ok.end();
