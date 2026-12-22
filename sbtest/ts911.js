// S911: 올인원 정산 — 세금 일정 · 입금과 배분 칸을 고치고 바로 다른 탭을 누르면(칸에서 나가며 저장) 답이 온 뒤 그 표가 새 탭 자리에 그려지던 것
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const a = ad.indexOf("    const el = e.target.closest('[data-tk]'); if (!el || !STX.taxp) return;"), z = ad.indexOf('\n  });', a);
ok(a > 0 && z > a, '코드 조각: 세금 일정 칸 저장');
const frag = 'scope.go = (e) => {\n' + ad.slice(a, z) + '\n};';
const mk = () => {
  const B = { calls: [], loads: 0, toasts: [], STX: { month: '2026-11', taxp: {}, tab: 'pnl', pnlT: 'tax' }, toast: (t) => B.toasts.push(t), loadTaxPlan: () => { B.loads++; } };
  B.api = (fn, m, k, f) => new Promise((res) => { B.calls.push({ fn, k, f, res }); });
  F.run(frag, B);
  const el = { dataset: { tk: 'ins|2026-11', tf: 'amt' }, value: '135,740', disabled: false };
  return { B, e: { target: { closest: () => el } }, el };
};
(async () => {
  let t = mk(); t.B.go(t.e); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_stlTaxSave' && t.B.calls[0].f.amt === '135740', '칸을 고치면 저장을 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.loads === 1, '세금 일정 탭에 그대로 있으면 표를 새로 받음');
  t = mk(); t.B.go(t.e); await F.tick(5);
  t.B.STX.pnlT = 'bal';
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.loads === 0 && t.B.toasts.length === 1, '그 사이 통장 잔액 탭으로 옮겼으면 세금 일정 표를 그 자리에 그리지 않음 (저장 안내는 그대로)');
  t = mk(); t.B.go(t.e); await F.tick(5);
  t.B.STX.tab = 'list';
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.loads === 0, '정산 목록으로 나갔어도 그리지 않음');
  const n1 = (ad.match(/if \(STX\.tab === 'pnl' && STX\.pnlT === 'fund'\) loadFund\(\);/g) || []).length;
  const bare = ad.split('\n').filter((l) => /^\s*loadFund\(\);\s*$/.test(l) || /STX\.pay = null; loadFund\(\);/.test(l)).length;
  ok(n1 === 2 && bare === 0, '입금과 배분의 칸 저장 · 체크 저장 두 곳도 그 탭일 때만 다시 그림 (' + n1 + ' · 남은 곳 ' + bare + ')');
  ok.end();
})();
