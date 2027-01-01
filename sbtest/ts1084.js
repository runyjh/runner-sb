// (S1084) 기사앱 알림 목록: 알림 한 건을 누르면 서버 · 배지 숫자는 읽음으로 바뀌는데, 갈 화면이 없는 알림은 그 줄의 「안 읽음」 모양(빨간 점 · 굵은 글씨)이 새로 고칠 때까지 남았음
//  → 누른 줄의 안 읽음 표시를 바로 지움. ✕ · 알림 열기는 예전 그대로
//  사용: node sbtest/ts1084.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const a = X.indexOf("  $('#paList').addEventListener('click', (e) => {"), b = X.indexOf('\n  });', a);
ok(a > 0 && b > a, '0 알림 목록 누름 처리를 찾음');
const pre = (/\n {2}let paDelAt = 0;/.exec(X) || [''])[0];
(async () => {
  const dom = D.dom(), del = [], marked = [], went = [];
  const base = { $: dom.$, Date: { now: () => 7000000 }, delAlerts: (ids) => { del.push(ids.join()); }, markAlerts: (ids) => { marked.push(ids.join()); }, openAlertTarget: (j) => { went.push(j); } };
  try { D.run(pre + '\n' + X.slice(a, b + 6), base); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); return ok.end(); }
  const row = (id, pj) => { const cls = new Set(['pmal', 'unread']); return { dataset: { al: id, pj: pj }, classList: { remove: (c) => cls.delete(c), contains: (c) => cls.has(c) } }; };
  const tap = (r) => dom.$('#paList')._ls.click({ target: { closest: (s) => (s === '[data-al]' ? r : null) } });
  const r1 = row('n1', '');
  tap(r1);
  ok(marked.join('/') === 'n1', '1 누른 알림을 읽음으로 보냄');
  ok(!r1.classList.contains('unread'), '2 갈 화면이 없는 알림: 누른 줄의 「안 읽음」 표시가 바로 없어짐');
  ok(r1.classList.contains('pmal') && went.length === 0, '3 다른 모양 · 화면 이동은 건드리지 않음');
  const r2 = row('n2', 'PJ-1');
  tap(r2);
  ok(!r2.classList.contains('unread') && went.join() === 'PJ-1', '4 갈 화면이 있는 알림도 읽음 표시 뒤 그 화면으로');
  dom.$('#paList')._ls.click({ target: { closest: (s) => (s === '[data-padel]' ? { dataset: { padel: 'n3' } } : null) } });
  ok(del.join() === 'n3' && marked.join('/') === 'n1/n2', '5 ✕ 는 예전 그대로 지우기만');
  ok.end();
})();
