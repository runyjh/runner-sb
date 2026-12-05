// S560 (대표 결정 12-05: 「퇴사자는 당연히 빼야지」): 노선을 지우거나 번호 · 캠프를 바꿀 때, 캠프를 지울 때 「이 노선이 기본노선인 기사 / 이 캠프가 소속인 기사」에 퇴사한 기사를 세지 않음
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
const r = s.J("(function () { var tok = createSession_(ADMIN_SESSION + 'A1', true).token; adm_campSave(tok, { name: '시험9캠프' }); var c = adm_routeAll(tok).camps.filter(function (x) { return /시험9/.test(x.name); })[0];" +
  " var ds = readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.status === ST.ACTIVE; }); var a = ds[0], b = ds[1];" +
  " var set = function (o, f) { writeFields_(SH.DRIVERS, o._row, f); forgetDriver_(o); };" +
  " set(a, { schCampId: c.id, schCamp: c.name, baseRoute: '900AB', workStatus: '퇴사' }); set(b, { schCampId: c.id, schCamp: c.name, baseRoute: '901A', workStatus: '재직' });" +
  " var lost = function (code) { return routeUnitsLost_([{ campId: c.id, code: code }], []); };" +
  " var out = { retired: lost('900AB'), active: lost('901A') };" +
  " out.del1 = adm_campDelete(tok, c.id);" +
  " set(readAll_(SH.DRIVERS).filter(function (x) { return x.id === b.id; })[0], { workStatus: '퇴사' });" +
  " out.active2 = lost('901A'); out.del2 = adm_campDelete(tok, c.id); return out; })()");
ok(r.retired === '', '1 퇴사한 기사만 쓰던 노선은 막지 않음 — ' + JSON.stringify(r.retired));
ok(/기본노선인 기사 1명/.test(r.active || ''), '2 재직 중인 기사의 기본노선은 예전처럼 막음 — ' + r.active);
ok(r.del1 && r.del1.ok === false && /소속인 기사가 1명/.test(r.del1.msg || ''), '3 캠프 지우기: 재직 기사 1명만 세어 막음(퇴사 기사는 안 셈) — ' + JSON.stringify(r.del1));
ok(r.active2 === '', '4 그 기사도 퇴사하면 노선 막음이 풀림');
ok(r.del2 && r.del2.ok === true, '5 소속 기사가 모두 퇴사면 캠프를 지울 수 있음 — ' + JSON.stringify(r.del2));
ok.end();
