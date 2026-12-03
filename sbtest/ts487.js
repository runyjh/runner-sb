// (S487) 기사앱 알림 목록: ✕(알림 지우기)는 줄마다 같은 자리(오른쪽 위)라, 한 줄을 지우면 올라온 다음 알림의 ✕ 가 같은 자리에 옴
//  → 두 번 두드리면 안 읽은 다음 알림까지 지워짐 (화면으로 재현: 4건 중 2건이 지워짐 · 되돌릴 수 없음)
//  → 지운 직후(0.45초)에는 다음 ✕ 를 받지 않음. 하나씩 이어서 지우기 · [모두 지우기] · 알림 열기는 예전 그대로
//  사용: node sbtest/ts487.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const a = X.indexOf("  $('#paList').addEventListener('click', (e) => {"), b = X.indexOf('\n  });', a);
ok(a > 0 && b > a, '0 알림 목록 누름 처리를 찾음');
const pre = (/\n {2}let paDelAt = 0;/.exec(X) || [''])[0];
(async () => {
  const dom = D.dom(), del = [], opened = [];
  let now = 7000000;
  const base = { $: dom.$, Date: { now: () => now }, delAlerts: (ids) => { del.push(ids.join()); }, markAlerts: (ids) => { opened.push(ids.join()); }, openAlertTarget: () => {} };
  try { D.run(pre + '\n' + X.slice(a, b + 6), base); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); return ok.end(); }
  const tapDel = (id) => dom.$('#paList')._ls.click({ target: { closest: (s) => (s === '[data-padel]' ? { dataset: { padel: id } } : null) } });
  const tapRow = (id) => dom.$('#paList')._ls.click({ target: { closest: (s) => (s === '[data-al]' ? { dataset: { al: id, pj: '' } } : null) } });
  tapDel('n1');
  ok(del.join('/') === 'n1', '1 첫 ✕ 는 그 알림을 지움');
  now += 180; tapDel('n2');
  ok(del.join('/') === 'n1', '2 바로 뒤(0.18초) 같은 자리의 두드림은 다음 알림을 지우지 않음 — 지운 것: ' + del.join('/'));
  now += 300; tapDel('n2');
  ok(del.join('/') === 'n1/n2', '3 0.45초가 지나면 다음 알림도 예전처럼 지워짐(하나씩 이어 지우기)');
  now += 100; tapRow('n3');
  ok(opened.join('/') === 'n3', '4 알림을 눌러 여는 것은 막지 않음');
  ok.end();
})();
