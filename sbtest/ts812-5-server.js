// S809-5 · S812-5 Codex 검토 고침: 예전 줄 · 21번째 업로드 · 메일 목록 읽기 오류 · 30일 지난 같은 PDF · 모르는 처리 · 사진 지우기 두 번에 · 날짜 · 없는 파일만 지운 것으로
//  새 서버에서 실행: SB_OUT=<out> node sbtest/_uisrv.js → node sbtest/ts812-5-server.js
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const J = ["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"];
(async () => {
  const a = await ev(`var out = {}, J = ${JSON.stringify(J)};
try {
  requireAdmin_ = function () { return { name: '시험관리', id: 'A1', loginId: 'adm1' }; };
  fkWeekDrivers_ = function () { return {}; };
  var D = todayText_();
  var row = function (route, m, d) { return { date: D, shift: '야간', camp: '시험캠프1', route: route, n: 1, mh: '', dh: '', m: { data: J[m] }, d: { data: J[d] } }; };
  // 6) 사진 지우기 두 번에
  appSetPut_('stFbpKeep', '3');
  adm_fbpSave('x', { up: 'upOLD02', file: 'old.pdf', rows: [{ date: '2025-01-02', shift: '야간', camp: '시험캠프1', route: '703C', n: 1, mh: '', dh: '', m: { data: J[0] }, d: { data: J[1] } }] });
  var o6 = fbpAll_().filter(function (o) { return o.route === '703C'; })[0], m6 = o6.m;
  var sw = function () { try { cache_().remove('fbpSweep'); } catch (e) {} fbpSweep_(); };
  sw(); fbpAll_().forEach(function (o) { if (o.route === '703C') writeFields_(SH.RFBP, o._row, { hidAt: '2020-01-01 00:00:00' }); });
  sw(); var afterClear = fbpAll_().filter(function (o) { return o.route === '703C'; })[0];
  out.two1 = [afterClear.hide, afterClear.m, DriveApp.getFileById(m6).getSize() > 0, fbpWipeQ_().indexOf(m6) >= 0];
  sw(); out.two2 = [DriveApp.getFileById(m6).getSize(), fbpWipeQ_().indexOf(m6)];
  // 1) 번호 없는 예전 줄
  adm_fbpSave('x', { up: 'upOLD01', file: '예전.pdf', rows: [row('701A', 0, 1)] });
  var o1 = fbpAll_().filter(function (o) { return o.route === '701A'; })[0]; writeFields_(SH.RFBP, o1._row, { ups: '' });
  var LG = adm_fbpList('x').files.filter(function (f) { return f.up.indexOf('legacy') === 0; }); out.legList = LG.length === 1 && /예전\\.pdf/.test(LG[0].file); var LID = LG.length ? LG[0].up : 'none';
  adm_fbpSave('x', { up: 'upNEW01', file: '새것.pdf', rows: [row('701A', 0, 1)] });
  adm_fbpDel('x', 'upNEW01');
  var o1b = fbpAll_().filter(function (o) { return o.route === '701A'; })[0]; out.leg = [o1b.hide, o1b.ups];
  out.legDel = [adm_fbpDel('x', LID).ok, fbpAll_().filter(function (o) { return o.route === '701A'; })[0].hide];
  // 2) 같은 줄 21번 넘게
  adm_fbpSave('x', { up: 'upAAA00', file: 'a0.pdf', rows: [row('702B', 2, 3)] });
  for (var i = 1; i <= 21; i++) adm_fbpSave('x', { up: 'upAAA' + (i < 10 ? '0' : '') + i, file: 'a.pdf', rows: [row('702B', 2, 3)] });
  for (var k = 1; k <= 21; k++) adm_fbpDel('x', 'upAAA' + (k < 10 ? '0' : '') + k);
  var o2 = fbpAll_().filter(function (o) { return o.route === '702B'; })[0]; out.many = [o2.hide, o2.ups];
  // 3) 메일 목록 읽기 오류
  var P = PropertiesService.getScriptProperties(); P.setProperty('FBP_MAILQ', '{깨짐'); _props = null;
  var e3 = ''; try { fbpMailQ_(); } catch (e) { e3 = String(e && e.message || e); } out.qbad = [/읽지 못했/.test(e3), P.getProperty('FBP_MAILQ')];
  P.setProperty('FBP_MAILQ', ''); _props = null; var e6 = ''; try { fbpMailQ_(); } catch (e) { e6 = 'x'; } P.deleteProperty('FBP_MAILQ'); _props = null; out.qnone = [e6, fbpMailQ_().length];
  // 4) 30일 지나 끝난(old) 같은 내용은 다시 받음
  P.setProperty('MAIL_KEY_HASH', sha256b64_('k8125')); P.setProperty('MAIL_ON', '1'); _props = null;
  var pdf = Utilities.base64Encode(Utilities.newBlob('%PDF-1.4\\nZ').getBytes());
  var F = { name: '프레시백 비정상 사진_러너_1.pdf', b64: pdf, from: 'x <grp_quickflex@coupangls.com>', subject: '[CLS] 프레시백 미회수 사진 안내(Weekly)_러너', date: '2026-12-17 18:00', msgId: 'z1' };
  api_mailFile('k8125', F); var q = fbpMailQ_(); q[0].st = 'old'; P.setProperty('FBP_MAILQ', JSON.stringify(q)); _props = null;
  var r4 = api_mailFile('k8125', Object.assign({}, F, { msgId: 'z2' })); out.oldAgain = [!r4.dup, fbpMailQ_().filter(function (x) { return x.st === 'new'; }).length];
  // 5) 모르는 처리
  var nid = fbpMailQ_().filter(function (x) { return x.st === 'new'; })[0].id;
  var r5 = adm_fbpMailDone('x', nid, 'dnoe', ''); out.badSt = [r5.ok, fbpMailQ_().filter(function (x) { return x.id === nid; })[0].st];
  // 지울 목록에 있어도 다시 쓰는 줄이 있으면 지우지 않음
  var o7 = fbpAll_().filter(function (o) { return o.route === '701A'; })[0];
  fbpWipeQPut_([o7.m]); sw(); out.reref = [DriveApp.getFileById(o7.m).getSize() > 0, fbpWipeQ_().length];
  out.resv = adm_fbpSave('x', { up: 'legacyXYZ1', file: 'x.pdf', rows: [row('709Z', 2, 3)] }).ok;
  var o9 = fbpAll_().filter(function (o) { return o.route === '703C'; })[0];
  // 7) 날짜
  out.date = [fbpRealDate_('2025-02-28'), fbpRealDate_('2025-02-28오류'), fbpRealDate_('2025-00-00'), fbpRealDate_('2025-02-30'), fbpRealDate_('')];
  // 8) 없는 파일만 지운 것으로
  var gf = DriveApp.getFileById; DriveApp.getFileById = function () { throw new Error('저장소 오류 500'); }; var w1 = fbpWipe_('abc');
  DriveApp.getFileById = function () { throw new Error('파일을 찾을 수 없습니다: abc'); }; var w2 = fbpWipe_('abc'); DriveApp.getFileById = gf;
  out.wipe = [w1, w2];
} catch (e) { out.err = String(e && e.stack || e); }
out`);
  if (a.err) console.log('ERR ' + a.err);
  const j = JSON.stringify;
  ok(a.legList, '1 번호 없는 예전 줄도 「올린 파일」 목록에 (지울 수 있게)');
  ok(a.leg && a.leg[0] === '' && /^legacy/.test(a.leg[1]), '2 예전 줄을 새 PDF 가 다시 담아도 새 PDF 를 지우면 예전 줄은 남음 ' + j(a.leg));
  ok(a.legDel && a.legDel[0] === true && a.legDel[1] === 'Y', '3 「예전 업로드」를 지우면 그때 숨김 ' + j(a.legDel));
  ok(a.many && a.many[0] === '' && a.many[1] === 'upAAA00', '4 같은 줄을 21번 넘게 올려도 첫 업로드 번호가 남음 ' + j(a.many));
  ok(a.qbad && a.qbad[0] && a.qbad[1] === '{깨짐', '5 메일 PDF 목록이 깨지면 멈추고 덮어쓰지 않음 ' + j(a.qbad));
  ok(a.qnone && a.qnone[0] === 'x' && a.qnone[1] === 0, '6 아직 없을 때만 빈 목록 (저장된 빈 값은 오류) ' + j(a.qnone));
  ok(a.oldAgain && a.oldAgain[0] && a.oldAgain[1] === 1, '7 30일 지나 끝난 PDF 와 같은 내용이 다시 오면 다시 받음 ' + j(a.oldAgain));
  ok(a.badSt && a.badSt[0] === false && a.badSt[1] === 'new', '8 모르는 처리는 done 으로 바꾸지 않고 거절 ' + j(a.badSt));
  ok(a.two1 && a.two1[0] === 'Y' && a.two1[1] === '' && a.two1[2] && a.two1[3], '9 2단계는 줄에서 사진 번호만 떼고 지울 목록에 (저장소 그대로) ' + j(a.two1));
  ok(a.two2 && a.two2[0] === 0 && a.two2[1] === -1, '10 다음 정리에 저장소에서 비우고 목록에서 뺌 ' + j(a.two2));
  ok(a.reref && a.reref[0] && a.reref[1] === 0, '11 지울 목록에 있어도 쓰는 줄이 있으면 지우지 않음 ' + j(a.reref));
  ok(j(a.date) === j([true, false, false, false, false]), '12 실제 달력 날짜만 오래된 줄로 셈 ' + j(a.date));
  ok(a.resv === false, '14 일반 업로드는 예약 번호(legacy…)를 못 씀');
  ok(j(a.wipe) === j([false, true]), '13 저장소 오류는 못 지운 것 · 없는 파일만 지운 것으로 ' + j(a.wipe));
})();
