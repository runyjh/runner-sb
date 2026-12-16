// S723 기사 명단 「알림 못 받음」: adm_listDrivers 의 pushFlag (off = 기기 없음 · 2건 연속 실패 / miss = 1시간 지난 최근 5건 도착 없음)
//  준비: SB_OUT=<out> node sbtest/_uisrv.js 를 띄운 뒤 실행 (화면 시험 ts723-browser.js 가 이 자료를 그대로 씀)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_; requireAdmin_ = function () { return { name: '시험', id: 'a1' }; };
try {
  var act = readAll_(SH.DRIVERS).filter(function (o) { return o.status === ST.ACTIVE && o.loginId && o.workStatus !== '퇴사'; }).slice(0, 10);
  out.n = act.length; out.ids = act.map(function (o) { return o.id; }); out.names = act.map(function (o) { return o.name; });
  var tok = [], log = [], k = 0;
  var t = function (minAgo) { var d = new Date(Date.now() - minAgo * 60000), p = function (x) { return (x < 10 ? '0' : '') + x; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); };
  var L = function (d, minAgo, res, rcv, why) { log.push({ id: 'Lt' + (k++) + 'xxxxxx', at: t(minAgo), driverId: d.id, name: d.name, kind: 'newjob', title: '새 일감', jobId: '', devs: 1, res: res, rcv: rcv || '', clk: '', why: why || '' }); };
  // 0: 기기 없음 → off · 1: 최근 5건 도착 없음 → miss · 2: 4건만 없음 + 그 앞 도착 → 정상 · 3: 최근 2건 실패 → off
  // 4: 5건 도착 없음이지만 그중 1건이 30분 전(기다림) → 앞의 1건 도착이 5건 안에 들어감 → 정상 · 5: 안 보냄 5건 + 도착 1 → 정상 · 6: 누름만 있는 건 → 정상
  // (S723-2) 7: 방금(10분 전) 2건 연속 실패 → 바로 off · 8: 미도착 5건 뒤 기기를 새로 등록(50분 전) → 정상 · 9: 미도착 5건 뒤 20분 전 알림이 도착 → 풀림
  for (var i = 1; i < act.length; i++) tok.push({ token: 'tk' + i + 'xxxxxxxxxx', driverId: act[i].id, name: act[i].name, device: '안드로이드 크롬', createdAt: t(i === 8 ? 50 : 60 * 24 * 10), lastOk: '' });
  L(act[7], 10, '성공 0 / 1대 · 실패 1 (500)'); L(act[7], 12, '성공 0 / 1대 · 실패 1 (500)'); [100, 200, 300].forEach(function (m) { L(act[7], m, '성공 1대', t(m - 1)); });
  [100, 200, 300, 400, 500].forEach(function (m) { L(act[8], m, '성공 1대'); });
  L(act[9], 20, '성공 1대', t(19)); [100, 200, 300, 400, 500].forEach(function (m) { L(act[9], m, '성공 1대'); });
  [100, 200, 300, 400, 500].forEach(function (m) { L(act[1], m, '성공 1대'); });
  [100, 200, 300, 400].forEach(function (m) { L(act[2], m, '성공 1대'); }); L(act[2], 500, '성공 1대', t(499)); L(act[2], 600, '성공 1대');
  L(act[3], 100, '성공 0 / 1대 · 실패 1 (500)'); L(act[3], 200, '성공 0 / 1대 · 실패 1 (500)');
  L(act[4], 30, '성공 1대'); [100, 200, 300, 400].forEach(function (m) { L(act[4], m, '성공 1대'); }); L(act[4], 500, '성공 1대', t(499));
  [100, 200, 300, 400, 500].forEach(function (m) { L(act[5], m, '안 보냄', '', '매너 시간'); }); L(act[5], 600, '성공 1대', t(599));
  [100, 200, 300, 400].forEach(function (m) { L(act[6], m, '성공 1대'); }); log.push({ id: 'Ltclkxxxxxx', at: t(500), driverId: act[6].id, name: act[6].name, kind: 'accept', title: '확정', jobId: '', devs: 1, res: '성공 1대', rcv: '', clk: t(498), why: '' });
  var old = readAll_(SH.PPUSH).filter(function (o) { return out.ids.indexOf(String(o.driverId)) >= 0; }).map(function (o) { return o._row; }).sort(function (a, b) { return b - a; });
  if (old.length) delRows_(sheet_(SH.PPUSH), old);
  appendObjs_(SH.PPUSH, tok); appendObjs_(SH.PLOG, log);
  try { cache_().remove('pushst'); } catch (e) {}
  var r = adm_listDrivers('t'); out.ok = r.ok;
  out.f = {}; r.rows.forEach(function (x) { if (x.pushFlag) out.f[x.id] = x.pushFlag; });
  out.stopped = r.rows.filter(function (x) { return x.pushFlag && (x.status !== ST.ACTIVE || !x.loginId || x.workStatus === '퇴사'); }).length;
} finally { requireAdmin_ = oa; }
out;`);
  ok(a.ok && a.n === 10, '0 명단 · 시험 기사 10명 (' + a.n + ')');
  const F = (i) => (a.f || {})[a.ids[i]];
  ok(F(0) && F(0).k === 'off' && /기기/.test(F(0).t), '1 기기 없음 → 알림 못 받음 ' + JSON.stringify(F(0)));
  ok(F(1) && F(1).k === 'miss', '2 최근 5건 도착 없음 → 알림 미도착 ' + JSON.stringify(F(1)));
  ok(!F(2), '3 4건만 없음 → 표시 없음 ' + JSON.stringify(F(2)));
  ok(F(3) && F(3).k === 'off' && /실패/.test(F(3).t), '4 최근 2건 연속 실패 → 알림 못 받음 ' + JSON.stringify(F(3)));
  ok(!F(4), '5 1시간 안 보낸 건은 기다림 → 표시 없음 ' + JSON.stringify(F(4)));
  ok(!F(5), '6 안 보냄(매너 시간)은 셈에서 뺌 → 표시 없음 ' + JSON.stringify(F(5)));
  ok(!F(6), '7 누름만 있어도 도착으로 봄 → 표시 없음 ' + JSON.stringify(F(6)));
  ok(F(7) && F(7).k === 'off' && /실패/.test(F(7).t), '9 방금 2건 연속 실패 → 1시간 안 기다리고 바로 ' + JSON.stringify(F(7)));
  ok(!F(8), '10 기기를 새로 등록하기 전 기록은 셈에서 뺌 ' + JSON.stringify(F(8)));
  ok(!F(9), '11 미도착이 쌓였어도 방금 도착하면 풀림 ' + JSON.stringify(F(9)));
  ok(a.stopped === 0, '8 정지 · 앱 미사용 · 퇴사 기사에는 표시 안 함');
  console.log('IDS ' + JSON.stringify(a.ids));
})();
