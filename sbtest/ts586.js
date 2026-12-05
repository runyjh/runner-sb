// S586: 올인원 계정관리 — 저장 · 삭제 답을 기다리는 사이 창을 닫고 다른 계정을 열면, 늦게 온 답이 지금 창을 닫고(새로 적던 비밀번호 칸도 비움)
//   「보이던 비밀번호 지우기」 · 안내가 지금 창의 계정 기준으로 돌던 것 → 창을 연 번호가 같을 때만 닫고, 나머지는 저장한 계정 기준
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const sub = F.fnSrc(ad, "$('#acForm').addEventListener('submit', (e) => {"), del = F.fnSrc(ad, "$('#acDel').addEventListener('click', () => {");
ok(!!sub && !!del, '코드 조각: 계정 저장 · 삭제');
ok(/function openAccount\(x\) \{\n\s+acEdit = x \|\| null; acSeq\+\+;/.test(ad), '계정 창을 열 때마다 번호를 올림');
const mk = (edit) => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], acEdit: edit, acSeq: 5, acShown: { A1: 'pw1', A2: 'pw2' }, toasts: [], closed: 0, loads: 0, calls: [],
    toast: (t) => B.toasts.push(t), acClose: () => { B.closed++; }, loadAccounts: () => { B.loads++; }, confirm: () => true };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  D.$('#acSvc').value = '쿠팡 어드민'; D.$('#acStatus [data-st].on').dataset.st = '사용';
  F.run(sub + ');\n' + del + ');', B);
  return { B, save: () => D.$('#acForm')._ls.submit({ preventDefault() {} }), del: () => D.$('#acDel')._ls.click({}) };
};
(async () => {
  let t = mk({ id: 'A1', service: '가' });
  t.save(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_accSave' && t.B.calls[0].a.id === 'A1', '저장: 연 계정으로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1 && /고쳤습니다/.test(t.B.toasts.join()) && !('A1' in t.B.acShown) && t.B.acShown.A2 === 'pw2', '저장: 보통 때는 창을 닫고 그 계정의 보이던 비밀번호를 지움');
  t = mk({ id: 'A1', service: '가' });
  t.save(); await F.tick(5); t.B.acEdit = { id: 'A2', service: '나' }; t.B.acSeq++;
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0, '저장: 그 사이 다른 계정을 열었으면 그 창을 닫지 않음');
  ok(!('A1' in t.B.acShown) && t.B.acShown.A2 === 'pw2', '저장: 보이던 비밀번호는 저장한 계정 것만 지움 — ' + Object.keys(t.B.acShown).join());
  t = mk(null);
  t.save(); await F.tick(5); t.B.acEdit = { id: 'A2', service: '나' }; t.B.acSeq++;
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && /추가했습니다/.test(t.B.toasts.join()) && t.B.acShown.A2 === 'pw2', '새 계정을 저장하는 사이 다른 계정을 열었으면: 닫지 않고 안내는 「추가했습니다」 — ' + t.B.toasts.join());
  t = mk(null);
  t.save(); await F.tick(5); t.B.acSeq++; /* 닫고 [새 계정]을 다시 엶 */
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && t.B.loads === 1, '새 계정 창을 다시 열어 적는 중이면 닫지 않음 · 목록은 새로 받음');
  t = mk({ id: 'A1', service: '가' });
  t.del(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_accDelete' && t.B.calls[0].a === 'A1', '삭제: 연 계정으로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1, '삭제: 보통 때는 창을 닫음');
  t = mk({ id: 'A1', service: '가' });
  t.del(); await F.tick(5); t.B.acEdit = { id: 'A2', service: '나' }; t.B.acSeq++;
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && /삭제했습니다/.test(t.B.toasts.join()), '삭제: 그 사이 다른 계정을 열었으면 그 창을 닫지 않음');
  ok.end();
})();
