// (S922) 올인원 기사 정보: 퇴사를 번복했던 기사(옛 퇴사일이 남아 있음)를 다시 [퇴사]로 바꾸면 퇴사일 칸을 오늘로 채움 (예전: 옛 퇴사일이 그대로 → 몇 달 전에 퇴사한 것으로 저장)
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const ln = ad.split('\n').filter((l) => l.indexOf("if (v === '퇴사') { const inp = $('[data-k=\"leaveDate\"]', $('#dBody'));") >= 0);
ok(ln.length === 1, '코드 줄: [퇴사]를 누르면 퇴사일 칸 채우기');
const run = (cur, val) => {
  const inp = { value: val, ev: 0, dispatchEvent() { inp.ev++; } };
  const B = { cur, dirty: {}, inp, set: null, Event: function () {}, Date, Object, String, ymdLocal: () => '2026-12-24', setDirty: (x) => { B.set = x; return 'filled'; } };
  B.$ = (s) => (s.indexOf('leaveDate') >= 0 ? inp : {});
  F.run('scope.go = (v, d) => {\n' + ln[0] + '\nreturn "as-is"; };', B);
  B.out = B.go('퇴사', { workStatus: '퇴사' }); return B;
};
let B = run({ id: 'd1', workStatus: '', leaveDate: '' }, '');
ok(B.inp.value === '2026-12-24' && B.inp.ev === 1 && B.out === 'filled', '퇴사일이 빈 재직 기사 → 오늘 (예전과 같음)');
B = run({ id: 'd1', workStatus: '', leaveDate: '2026-06-09' }, '2026-06-09');
ok(B.inp.value === '2026-12-24' && B.inp.ev === 1, '번복했던 기사(옛 퇴사일 2026-06-09 이 남음)를 다시 퇴사로 → 오늘 (지금 ' + B.inp.value + ')');
ok(B.set && B.set.workStatus === '퇴사', '근무상태 바꿈도 함께 표시');
B = run({ id: 'd1', workStatus: '휴직', leaveDate: '2026-06-09' }, '2026-06-09');
ok(B.inp.value === '2026-12-24', '휴직 중인 기사도 같음');
B = run({ id: 'd1', workStatus: '', leaveDate: '2026-06-09' }, '2026-12-31');
ok(B.inp.value === '2026-12-31' && B.inp.ev === 0 && B.out === 'as-is', '사무실이 퇴사일을 먼저 직접 적어 두었으면 그대로');
B = run({ id: 'd1', workStatus: '퇴사', leaveDate: '2026-06-09' }, '2026-06-09');
ok(B.inp.value === '2026-06-09' && B.inp.ev === 0, '이미 퇴사인 기사의 퇴사일은 건드리지 않음');
ok.end();
