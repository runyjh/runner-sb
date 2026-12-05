// S589: 올인원 이슈 창 [삭제] — 답을 기다리는 사이 창을 닫고 다른 이슈를 열어 고치면, 늦게 온 답이 그 창을 닫던 것 → 지운 이슈 창일 때만 닫음
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const del = F.fnSrc(ad, "$('#isMDel').addEventListener('click', () => {");
ok(!!del, '코드 조각: 이슈 삭제');
const mk = () => {
  const D = F.dom();
  const x = { id: 'I1', name: '가', date: '2026-12-06', kind: '질병', result: '미입차', link: 'Y' };
  const B = { $: D.$, IS: { cur: x }, toasts: [], closed: 0, loads: 0, calls: [], synced: [], cells: 0,
    toast: (t) => B.toasts.push(t), isClose: () => { B.closed++; }, loadIssue: () => { B.loads++; }, confirm: () => true, isMd: () => '12/6', isSyncSched: (a, id) => B.synced.push(id || (a && a.id)), isApplyCells: (c) => { B.cells += (c || []).length; } };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  F.run(del + ');', B);
  return { B, del: () => D.$('#isMDel')._ls.click({}) };
};
(async () => {
  let t = mk();
  t.del(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_schIssueDel' && t.B.calls[0].a === 'I1', '연 이슈로 보냄');
  t.B.calls[0].res({ ok: true, cells: [{ row: 'd1' }], reIssues: [] }); await F.tick(10);
  ok(t.B.closed === 1 && t.B.synced.join() === 'I1' && t.B.cells === 1 && /지웠습니다/.test(t.B.toasts.join()), '보통 때: 창을 닫고 기사스케줄 칸 · 목록을 고침');
  t = mk();
  t.del(); await F.tick(5); t.B.IS.cur = { id: 'I2', name: '나' };
  t.B.calls[0].res({ ok: true, cells: [{ row: 'd1' }], reIssues: [] }); await F.tick(10);
  ok(t.B.closed === 0, '그 사이 다른 이슈를 열었으면 그 창을 닫지 않음');
  ok(t.B.synced.join() === 'I1' && t.B.cells === 1 && /지웠습니다/.test(t.B.toasts.join()), '기사스케줄 칸 · 안내는 그대로');
  t = mk();
  t.del(); await F.tick(5); t.B.IS.cur = null;
  t.B.calls[0].res({ ok: true, cells: [], reIssues: [] }); await F.tick(10);
  ok(t.B.closed === 0 && /지웠습니다/.test(t.B.toasts.join()), '그 사이 [새 이슈] 창을 열었어도 닫지 않음');
  ok.end();
})();
