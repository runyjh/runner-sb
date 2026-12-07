// S627 (대표 승인 12-07 「둘 다 올려」 · 예전 정하실 것 20): 피크 예상 물량 알림 — 퇴사일이 지난 기사(앱이 아직 정지 안 됨)는 받는 사람에서 뺌 (휴대폰 알림 · 알림함 모두 · 규칙은 seenGone_ 그대로 · 퇴사 예정(퇴사일 전)은 그대로 받음)
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
const r = s.J("(function () { var tok = createSession_(ADMIN_SESSION + 'A1', true).token; appSetPut_('peakDrvOn', 'ON', '');" +
  " var ds = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.status === ST.ACTIVE; }); var a = ds[0], b = ds[1], c = ds[2];" +
  " var set = function (o, f) { writeFields_(SH.DRIVERS, o._row, f); forgetDriver_(o); };" +
  " set(a, { schCamp: '군포1캠프', workStatus: '퇴사', leaveDate: '2026-11-20' }); set(b, { schCamp: '군포1캠프', workStatus: '재직', leaveDate: '' }); set(c, { schCamp: '군포1캠프', workStatus: '퇴사', leaveDate: '2026-12-10' });" +
  " var sent = [], box = []; pmPushSend_ = function (L) { sent = L.map(function (x) { return x.driverId; }); return L.length; }; pmAlertAdd_ = function (L) { box = L.map(function (x) { return x.driverId; }); };" +
  " var res = adm_peakSave(tok, { file: 'peak.xlsx', period: '2026-12', rows: [{ camp: '군포1캠프', code: '200_A', date: '2026-12-20', qty: 300 }], push: true });" +
  " return { res: res, sent: sent, box: box, a: String(a.id), b: String(b.id), c: String(c.id), set: pkSettings_() }; })()");
ok(r.res && r.res.ok && r.res.added === 1, '0 저장됨 — ' + JSON.stringify(r.res));
ok(r.sent.indexOf(r.b) >= 0, '1 재직 기사는 휴대폰 알림을 받음 — ' + JSON.stringify(r.sent));
ok(r.sent.indexOf(r.a) < 0, '2 퇴사일이 지난 기사는 휴대폰 알림에서 빠짐');
ok(r.box.indexOf(r.a) < 0 && r.box.indexOf(r.b) >= 0, '3 알림함도 같음(퇴사일 지난 기사 빠짐 · 재직 기사 들어감)');
ok(r.sent.indexOf(r.c) >= 0 && r.box.indexOf(r.c) >= 0, '4 퇴사 예정(퇴사일 전)은 그대로 받음');
ok(r.res.pushed === r.sent.length, '5 보낸 수 = 받는 사람 수 — ' + r.res.pushed);
ok.end();
