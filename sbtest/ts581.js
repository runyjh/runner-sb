// S581: 올인원 기사 삭제 — 답을 기다리는 사이 다른 기사 창을 열어 고치고 있으면, 늦게 온 「삭제」 답이 그 창을 닫아 고치던 내용이 말없이 사라지던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const f = F.fnSrc(ad, 'function deleteDriver(d) {');
ok(!!f, '코드 조각: 기사 삭제');
const mk = () => {
  const B = { calls: [], toasts: [], closed: 0, dirty: {}, cur: { id: 'd1', name: '가' }, all: [{ id: 'd1', status: '승인' }, { id: 'd2', status: '승인' }], counts: { all: 2, 승인: 2 },
    toast: (t) => B.toasts.push(t), confirm: () => true, ask: () => Promise.resolve('가'), renderTabs: () => {}, renderRows: () => {}, closeDrawer: () => { B.closed++; B.cur = null; } };
  B.api = (fn, id) => new Promise((res, rej) => { B.calls.push({ fn, id, res, rej }); });
  F.run(f + '\n; scope.deleteDriver = deleteDriver;', B);
  return B;
};
(async () => {
  let B = mk();
  B.deleteDriver(B.cur); await F.tick(5);
  ok(B.calls.length === 1 && B.calls[0].fn === 'adm_deleteDriver' && B.calls[0].id === 'd1', '이름을 맞게 적으면 보냄');
  B.calls[0].res({ ok: true }); await F.tick(10);
  ok(B.closed === 1 && B.all.length === 1 && /삭제했습니다/.test(B.toasts.join()), '보통 때: 창을 닫고 목록에서 뺌');
  B = mk();
  B.deleteDriver(B.cur); await F.tick(5); B.cur = { id: 'd2', name: '나' }; B.dirty = { phone: '010' };
  B.calls[0].res({ ok: true }); await F.tick(10);
  ok(B.closed === 0 && B.cur && B.cur.id === 'd2' && B.all.length === 1 && B.all[0].id === 'd2', '그 사이 다른 기사 창을 열었으면 그 창은 닫지 않음 · 목록에서는 뺌');
  B = mk();
  B.deleteDriver(B.cur); await F.tick(5); B.cur = null; B.calls[0].res({ ok: true }); await F.tick(10);
  ok(B.closed === 1, '그 사이 창이 닫혀 있었으면 예전처럼 정리');
  ok.end();
})();
