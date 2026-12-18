// S812-9 Codex: 보관 기간을 늘려 되살릴 줄이 100개 넘으면 101번째 줄 사진이 2단계에서 떼어지던 문제
//  새 서버에서 실행: SB_OUT=<out> node sbtest/_uisrv.js → node sbtest/ts812-5-server.js
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const J = ["/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDmaKKK8g/RD//Z", "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwB1FFFfJHwx/9k=", "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDgKKKK/RDkP//Z", "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDqqKKK/OzrP//Z"];
(async () => {
  const a = await ev(`var out = {}, J = ${JSON.stringify(J)};
try {
  requireAdmin_ = function () { return { name: '시험관리', id: 'A1', loginId: 'adm1' }; };
  fkWeekDrivers_ = function () { return {}; };
  appSetPut_('stFbpKeep', '3');
  var mine0 = function () { return fbpAll_().filter(function (o) { return /^R1/.test(o.route); }).length; };
  var rows = []; for (var i = 0; i < 101; i++) rows.push({ date: '2025-01-02', shift: '야간', camp: '시험캠프1', route: 'R' + (1000 + i), n: 1, mh: '', dh: '', m: { data: J[0] }, d: { data: J[1] } });
  var sv = null; for (var k = 0; k < rows.length; k += 12) { sv = adm_fbpSave('x', { up: 'upREV' + (100 + k), file: 'old' + k + '.pdf', rows: rows.slice(k, k + 12) }); if (!sv.ok) break; } out.sv = JSON.stringify(sv).slice(0, 200); out.n0 = mine0();
  var sw = function () { try { cache_().remove('fbpSweep'); } catch (e) {} fbpSweep_(); };
  var mine = function () { return fbpAll_().filter(function (o) { return /^R1/.test(o.route); }); };
  sw(); sw();
  out.hid = mine().filter(function (o) { return o.hide === 'Y'; }).length;
  mine().forEach(function (o) { writeFields_(SH.RFBP, o._row, { hidAt: '2020-01-01 00:00:00' }); });
  appSetPut_('stFbpKeep', '0');
  sw();
  var r1 = mine(); out.after1 = [r1.filter(function (o) { return o.hide !== 'Y'; }).length, r1.filter(function (o) { return !o.m; }).length, fbpWipeQ_().length];
  sw();
  var r2 = mine(); out.after2 = [r2.filter(function (o) { return o.hide !== 'Y'; }).length, r2.filter(function (o) { return !o.m; }).length];
  // (S812-10) 번호 없는 예전 줄도 나이로 숨긴 뒤 보관을 늘리면 되살아남
  appSetPut_('stFbpKeep', '3');
  adm_fbpSave('x', { up: 'upLEG0001', file: 'leg.pdf', rows: [{ date: '2025-01-03', shift: '야간', camp: '시험캠프1', route: 'L9001', n: 1, mh: '', dh: '', m: { data: J[2] }, d: { data: J[3] } }] });
  var lg = function () { return fbpAll_().filter(function (o) { return o.route === 'L9001'; })[0]; };
  writeFields_(SH.RFBP, lg()._row, { ups: '' });
  sw(); sw(); sw(); var l1 = lg(); out.leg1 = [l1.hide, /^legacy/.test(l1.ups)];
  writeFields_(SH.RFBP, l1._row, { hidAt: '2020-01-01 00:00:00' }); appSetPut_('stFbpKeep', '0'); sw(); sw();
  var l2 = lg(); out.leg2 = [l2.hide, !!l2.m];
} catch (e) { out.err = String(e && e.stack || e); }
JSON.stringify(out);`);
  if (a.err) { ok(false, a.err); return; }
  ok(a.hid === 101, '1 3개월 지난 101줄 숨김 ' + a.hid);
  ok(a.after1[0] === 100 && a.after1[1] === 0 && a.after1[2] === 0, '2 계속 보관으로 바꾸면 100줄 되살리고 101번째 줄 사진은 떼지 않음 ' + JSON.stringify(a.after1));
  ok(a.leg1[0] === 'Y' && a.leg1[1] && a.leg2[0] === '' && a.leg2[1], '4 번호 없는 예전 줄: 나이로 숨길 때 예전 번호를 붙이고, 보관을 늘리면 사진째 되살림 ' + JSON.stringify([a.leg1, a.leg2]));
  ok(a.after2[0] === 101 && a.after2[1] === 0, '3 다음 정리에서 101번째 줄도 되살림 ' + JSON.stringify(a.after2));
})();
