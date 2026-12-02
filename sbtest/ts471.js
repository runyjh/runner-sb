// (S471) 올인원 기사 정보 창 「근무상태」: 재직인 기사에서 [퇴사]를 눌렀다가 다시 [재직]·[휴직]으로 돌리면, [퇴사]를 누를 때 저절로 들어간 퇴사일(숨은 칸)이
//  「1개 항목이 바뀌었습니다」로 남고 [저장]하면 재직인 기사에 오늘 날짜의 퇴사일이 저장되던 것 → 원래 퇴사가 아니던 기사는 퇴사일 칸을 처음 값으로 되돌림
//  (원래 퇴사인 기사의 퇴사일 · 퇴사로 두고 고친 퇴사일은 예전 그대로)
//  사용: node sbtest/ts471.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
let src = '';
if (A.indexOf('  function wsLeaveBack(d, v) {') >= 0) src = D.fnSrc(A, '  function wsLeaveBack(d, v) {') + '\n; scope.wsLeaveBack = wsLeaveBack;';
ok(!!src, '0 퇴사일 칸을 되돌리는 함수가 있음');
ok(/setDirty\(wsLeaveBack\(d, v\)\);\s*\n\s*return;\s*\n\s*}\s*\n\s*if \(ttl && cur\)/.test(A), '0-1 근무상태 단추를 누를 때 그 함수를 거침');
const go = (cur, d, v) => {
  const dom = D.dom(), inp = dom.$('leave'); inp.value = d.leaveDate || cur.leaveDate || ''; inp.classList.add('dirty');
  const base = { cur, $: (sel) => (/leaveDate/.test(sel) ? inp : dom.$(sel)) };
  if (!src) return { d, val: inp.value, dirty: true };
  D.run(src, base);
  const out = base.wsLeaveBack(Object.assign({}, d), v);
  return { d: out, val: inp.value, dirty: inp.classList.contains('dirty') };
};
let r = go({ workStatus: '', leaveDate: '' }, { workStatus: '퇴사', leaveDate: '2026-12-03' }, '');
ok(!('leaveDate' in r.d) && r.val === '' && !r.dirty, '1 재직 → [퇴사] → [재직]: 퇴사일이 바뀐 항목에서 빠지고 칸이 비워짐 — ' + JSON.stringify(r));
r = go({ workStatus: '', leaveDate: '2026-05-01' }, { leaveDate: '2026-12-03' }, '휴직');
ok(!('leaveDate' in r.d) && r.val === '2026-05-01', '2 [휴직]으로 돌려도 같음 · 전에 적혀 있던 날짜로 되돌림 — ' + JSON.stringify(r));
r = go({ workStatus: '', leaveDate: '' }, { workStatus: '퇴사', leaveDate: '2026-12-03' }, '퇴사');
ok(r.d.leaveDate === '2026-12-03' && r.val === '2026-12-03', '3 [퇴사]로 둔 동안에는 퇴사일 그대로');
r = go({ workStatus: '퇴사', leaveDate: '2026-11-30' }, { leaveDate: '2026-12-01' }, '');
ok(r.d.leaveDate === '2026-12-01', '4 원래 퇴사인 기사는 손대지 않음(예전 그대로)');
r = go({ workStatus: '', leaveDate: '' }, { name: '가' }, '');
ok(r.d.name === '가' && !('leaveDate' in r.d), '5 다른 바뀐 항목은 그대로');
ok.end();
