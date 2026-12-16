// S736 알림 켜기 안내 기록(adm_pushGuide) · 명단 pushFlag 의 r(까닭) · g(안내한 때) · 대시보드 「휴대폰 알림 점검」이 명단과 같은 숫자
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄우고 ts723-server.js 를 먼저 실행 (자료 그대로 씀)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험관리자', id: 'a1', loginId: 'boss' }; };
try {
  var L = adm_listDrivers('t'), F = L.rows.filter(function (x) { return x.pushFlag; });
  out.n = F.length; out.rs = F.map(function (x) { return x.pushFlag.r; });
  out.fail = F.filter(function (x) { return x.pushFlag.r === 'fail'; }).length; out.miss = F.filter(function (x) { return x.pushFlag.r === 'miss'; }).length;
  var id = F[0].id; out.g1 = adm_pushGuide('t', id); out.bad = adm_pushGuide('t', 'D_NONE');
  out.dup = adm_pushGuide('t', id); out.force = adm_pushGuide('t', id, true);
  var PLg = adm_pushLog('t', id); out.plFlag = PLg && PLg.flag; out.plWho = PLg && PLg.who;
  var L2 = adm_listDrivers('t'); out.after = (L2.rows.filter(function (x) { return x.id === id; })[0] || {}).pushFlag;
  var H = adm_home('t', true); out.todo = (H.todo || []).filter(function (x) { return x.k === 'nopush'; })[0];
} finally { requireAdmin_ = oa; }
out;`);
  ok(a.n > 3 && a.rs.every((r) => ['none', 'ios', 'off', 'fail', 'miss'].includes(r)), '1 모든 표시에 까닭(r) ' + a.rs.join(','));
  ok(a.fail >= 1 && a.miss === 1, '2 연속 실패 · 미도착 까닭 ' + a.fail + '/' + a.miss);
  ok(a.g1 && a.g1.ok && a.g1.by === '시험관리자' && /^\d{4}-\d\d-\d\d/.test(a.g1.at), '3 안내 기록 ' + JSON.stringify(a.g1));
  ok(a.bad && a.bad.ok === false, '4 없는 기사는 거절');
  ok(a.after && a.after.g === a.g1.at && a.after.gb === '시험관리자', '5 명단에 안내한 때 · 누가 ' + JSON.stringify(a.after));
  ok(a.todo && a.todo.n === a.n && a.todo.go === 'drvpf', '6 대시보드 줄 = 명단 숫자 · 명단 🔕 탭으로 ' + JSON.stringify(a.todo));
  ok(a.todo && /못 받음 \d+/.test(a.todo.label) && /미도착 1/.test(a.todo.label), '7 대시보드 줄 못 받음 · 미도착 나눠 ' + (a.todo || {}).label);
  ok(a.dup && a.dup.ok === false && a.dup.code === 'DUP' && a.dup.at, '8 오늘 또 보내면 DUP ' + JSON.stringify(a.dup));
  ok(a.force && a.force.ok === true && a.force.prev && a.force.prev.at === a.g1.at, '9 force 면 다시 기록 · 오늘 먼저 안내한 때(prev) ' + JSON.stringify(a.force));
  ok(a.plFlag && a.plFlag.k && a.plFlag.g && a.plWho && a.plWho.name, '10 알림 기록 응답에 flag · who ' + JSON.stringify({ f: a.plFlag, w: a.plWho && a.plWho.name }));
})();
