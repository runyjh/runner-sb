// (S864) 기사앱 알림 목록: 알림 확인 답이 오기 전에 [지우기] · [모두 읽음]을 누르면, 늦게 온 답(누르기 전 목록)이 화면을 되돌리던 것
//   (지운 알림이 다시 나타나고 안 읽음 숫자도 되돌아옴) → 받는 사이 읽음 · 지우기를 눌렀으면 그 답은 버리고 다음 확인 때 새로 받음
//  사용: node sbtest/ts864.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const idx = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Index.html');
const a = idx.indexOf("  let paVer = '', paList = []"), a2 = idx.indexOf('\n  let ', a + 10) > 0 ? idx.indexOf('\n', idx.indexOf('paFirst = true;', a)) : -1;
let head = idx.slice(a, a2); const nx = idx.slice(a2 + 1, idx.indexOf('\n', a2 + 1)); if (/^\s*let paMut/.test(nx)) head += '\n' + nx;
const poll = F.fnSrc(idx, 'function pollAlerts(force) {'), mark = F.fnSrc(idx, 'function markAlerts(ids) {'), del = F.fnSrc(idx, 'function delAlerts(ids) {');
ok(a > 0 && !!poll && !!mark && !!del, '알림 확인 · 읽음 · 지우기 코드를 찾음');
function world() {
  const D = F.dom(), wait = [];
  const B = { $: D.$, TOKEN: 'k', store: { get: () => 'T' }, document: { hidden: false }, lsGet: () => '', seenGet: () => [], Date, JSON, Math, String, Promise, window: {}, PVT: false, pushBusy: true, LV: {}, liveApply: () => {}, liveHome: () => {},
    api: (fn) => new Promise((res) => wait.push({ fn, res })) };
  F.run(head + '\n' + poll + '\n' + mark + '\n' + del + '\nscope.poll = pollAlerts; scope.mark = markAlerts; scope.del = delAlerts; scope.list = () => paList; scope.unread = () => paUnread; scope.ver = () => paVer;', B);
  return { B, wait };
}
const AL = () => [{ id: 'a1', jobId: 'J1', read: false, at: '2026-12-22 01:00:00' }, { id: 'a2', jobId: 'J2', read: false, at: '2026-12-22 01:01:00' }];
(async () => {
  // 1 목록을 받아 둔 뒤, 다시 확인하는 사이 하나를 지움 → 늦게 온 답이 되살리지 않음
  let w = world(); w.B.poll(true); w.wait[0].res({ ok: true, ver: 'v1', alerts: AL(), unread: 2 }); await F.tick(5);
  ok(w.B.list().length === 2 && w.B.unread() === 2, '1a 처음 받은 목록 2건');
  w.B.poll(true); const p2 = w.wait.find((x, i) => i > 0 && x.fn === 'api_pmAlerts');
  w.B.del(['a1']);
  ok(w.B.list().length === 1 && w.B.unread() === 1, '1b 지우면 화면에서 바로 빠짐');
  p2.res({ ok: true, ver: 'v2', alerts: AL(), unread: 2 }); await F.tick(5);
  ok(w.B.list().length === 1 && w.B.list()[0].id === 'a2', '1c 지우기 전에 떠난 확인의 답이 와도 지운 알림이 되살아나지 않음 (' + w.B.list().length + '건)');
  ok(w.B.unread() === 1, '1d 안 읽음 숫자도 그대로 (' + w.B.unread() + ')');
  ok(w.B.ver() === '', '1e 버린 뒤에는 다음 확인이 목록을 새로 받음');
  // 2 모두 읽음도 같음
  w = world(); w.B.poll(true); w.wait[0].res({ ok: true, ver: 'v1', alerts: AL(), unread: 2 }); await F.tick(5);
  w.B.poll(true); const q2 = w.wait.find((x, i) => i > 0 && x.fn === 'api_pmAlerts');
  w.B.mark('all'); q2.res({ ok: true, ver: 'v2', alerts: AL(), unread: 2 }); await F.tick(5);
  ok(w.B.unread() === 0 && w.B.list().every((x) => x.read), '2 모두 읽음 뒤 늦게 온 답이 안 읽음으로 되돌리지 않음 (' + w.B.unread() + ')');
  // 3 누른 것이 없으면 예전 그대로 받음
  w = world(); w.B.poll(true); w.wait[0].res({ ok: true, ver: 'v1', alerts: AL(), unread: 2 }); await F.tick(5);
  w.B.poll(true); w.wait.find((x, i) => i > 0 && x.fn === 'api_pmAlerts').res({ ok: true, ver: 'v3', alerts: AL().slice(0, 1), unread: 1 }); await F.tick(5);
  ok(w.B.list().length === 1 && w.B.ver() === 'v3', '3 누른 것이 없으면 새 목록을 그대로 받음');
  ok.end();
})();
