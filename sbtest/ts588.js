// S588: 올인원 노선 추가 · 수정 창 — 저장 · 삭제 답을 기다리는 사이 창을 닫고 다른 노선 창을 열어 적으면, 늦게 온 답이 그 창을 닫던 것
//   → 창을 연 번호가 같을 때만 닫음 (목록 · 안내는 그대로)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const sub = F.fnSrc(ad, "$('#routeForm').addEventListener('submit', (e) => {"), del = F.fnSrc(ad, "$('#rmDel').addEventListener('click', () => {");
ok(!!sub && !!del, '코드 조각: 노선 저장 · 삭제');
ok(/function openRouteAdd\(\) \{\n\s+rmEdit = null; rmSeq\+\+;/.test(ad) && /\n\s+rmEdit = r; rmSeq\+\+;/.test(ad), '노선 창(추가 · 수정)을 열 때마다 번호를 올림');
const R1 = () => ({ id: 'R1', code: '200A', campId: 'c1', status: '운영', memo: '', guide: '', updatedAt: 't' });
const mk = (edit) => {
  const D = F.dom();
  const B = { $: D.$, rmEdit: edit, rmSeq: 7, curCamp: 'c1', CODE_RE: /^[A-Za-z0-9가-힣-]+$/, toasts: [], calls: [], patched: [], dropped: [], drawn: 0,
    toast: (t) => B.toasts.push(t), confirm: () => true, normCode: (x) => String(x || '').trim(), campById: () => ({ name: '군포1' }), cutEul: (x) => x + '를',
    parseCodes: () => [{ code: '300A' }], patchRoute: (r) => B.patched.push(r.id), dropRoutes: (a) => B.dropped.push(...a), renderCampList: () => {}, renderCampMain: () => { B.drawn++; }, lnAskEnd: () => {} };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  D.$('#rmCode').value = '200A'; D.$('#rmCamp').value = 'c1'; D.$('#rmMemo').value = '새 메모'; D.$('#rmGuide').value = '';
  F.run(sub + ');\n' + del + ');', B);
  const hid = () => D.$('#routeModal')._cls.has('hidden');
  return { B, hid, save: () => D.$('#routeForm')._ls.submit({ preventDefault() {} }), del: () => D.$('#rmDel')._ls.click({}) };
};
(async () => {
  let t = mk(R1());
  t.save(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_routeSave' && t.B.calls[0].a.id === 'R1' && t.B.calls[0].a.memo === '새 메모', '수정: 연 노선으로 보냄');
  t.B.calls[0].res({ ok: true, route: R1() }); await F.tick(10);
  ok(t.hid() && t.B.patched.join() === 'R1' && /저장했습니다/.test(t.B.toasts.join()), '수정: 보통 때는 창을 닫음');
  t = mk(R1());
  t.save(); await F.tick(5); t.B.rmEdit = { id: 'R2', code: '201A' }; t.B.rmSeq++;
  t.B.calls[0].res({ ok: true, route: R1() }); await F.tick(10);
  ok(!t.hid(), '수정: 그 사이 다른 노선 창을 열었으면 그 창을 닫지 않음');
  ok(t.B.patched.join() === 'R1' && /저장했습니다/.test(t.B.toasts.join()) && t.B.drawn === 1, '수정: 목록 · 안내는 그대로');
  t = mk(null);
  t.save(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_routeBulkAdd', '추가: 보냄');
  t.B.calls[0].res({ ok: true, routes: [{ id: 'R9' }], skipped: [] }); await F.tick(10);
  ok(t.hid() && t.B.patched.join() === 'R9' && /1개 노선을 추가했습니다/.test(t.B.toasts.join()), '추가: 보통 때는 창을 닫음');
  t = mk(null);
  t.save(); await F.tick(5); t.B.rmSeq++; /* 닫고 [노선 추가]를 다시 열어 적는 중 */
  t.B.calls[0].res({ ok: true, routes: [{ id: 'R9' }], skipped: [] }); await F.tick(10);
  ok(!t.hid() && t.B.patched.join() === 'R9', '추가: 그 사이 창을 다시 열어 적는 중이면 닫지 않음 · 목록에는 넣음');
  t = mk(R1());
  t.del(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_routeDelete' && t.B.calls[0].a.join() === 'R1', '삭제: 연 노선으로 보냄');
  t.B.calls[0].res({ ok: true, deleted: ['R1'] }); await F.tick(10);
  ok(t.hid() && t.B.dropped.join() === 'R1', '삭제: 보통 때는 창을 닫음');
  t = mk(R1());
  t.del(); await F.tick(5); t.B.rmEdit = { id: 'R2', code: '201A' }; t.B.rmSeq++;
  t.B.calls[0].res({ ok: true, deleted: ['R1'] }); await F.tick(10);
  ok(!t.hid() && t.B.dropped.join() === 'R1' && /삭제했습니다/.test(t.B.toasts.join()), '삭제: 그 사이 다른 노선 창을 열었으면 그 창을 닫지 않음 · 목록에서는 뺌');
  ok.end();
})();
