// S812 메일로 온 프레시백 PDF: 수집기 → api_mailFile(PDF) → 받아 둠(FBP_MAILQ) → 관리자 PC 화면이 받아(조각) 읽고 끝 표시
//  새 서버에서 실행: SB_OUT=<out> node sbtest/_uisrv.js → node sbtest/ts812-server.js
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {};
try {
  var P = PropertiesService.getScriptProperties(); P.setProperty('MAIL_KEY_HASH', sha256b64_('k812')); P.setProperty('MAIL_ON', '1'); _props = null;
  var WHO = 'adm1';
  requireAdmin_ = function () { return { name: '시험관리', id: 'A1', loginId: WHO }; };
  var pdf = function (s) { return Utilities.base64Encode(Utilities.newBlob('%PDF-1.4\\n' + s).getBytes()); };
  var F = function (o) { return Object.assign({ name: '프레시백 비정상 사진_러너_20261217.pdf', b64: pdf('a'), from: 'GRP_Quickflex <grp_quickflex@coupangls.com>', subject: '[CLS] 프레시백 미회수 사진 안내(Weekly)_러너', date: '2026-12-17 18:09', msgId: 'g1' }, o || {}); };
  var logN = function () { return readAll_(SH.MAILLOG).filter(function (o) { return o.kind === '미회수 사진'; }).length; };
  out.key = api_mailFile('bad', F()).code;
  out.from = api_mailFile('k812', F({ from: 'x <a@evil.com>' })).status;
  out.name = api_mailFile('k812', F({ name: '견적서.pdf' })).status;
  out.notPdf = [api_mailFile('k812', F({ b64: Utilities.base64Encode(Utilities.newBlob('hello world').getBytes()) })).status, logN()];
  var g = api_mailFile('k812', F()); out.good = [g.ok, g.status, g.kind, fbpMailQ_().length, logN()];
  out.dup = [api_mailFile('k812', F()).dup, api_mailFile('k812', F({ msgId: 'g9', name: '프레시백 비정상 사진 (1).pdf' })).dup, fbpMailQ_().length];
  out.xlsxSkip = api_mailFile('k812', F({ name: 'a.txt' })).status;
  var Q = adm_fbpMailQ('x'); var id = Q.items[0].id; out.q = [Q.items.length, Q.items[0].st, Q.items[0].name, 'fid' in Q.items[0], 'sha' in Q.items[0]];
  var G = adm_fbpMailGet('x', id, 0, true); out.get = [G.ok, G.parts, G.b64 === pdf('a'), G.size, fbpMailQ_()[0].st, fbpMailQ_()[0].by];
  WHO = 'adm2'; out.other = [adm_fbpMailGet('x', id, 0, true).busy, adm_fbpMailQ('x').items.length];
  var q0 = fbpMailQ_(); q0[0].busyAt = Date.now() - 16 * 60000; fbpMailQPut_(q0); out.stale = [adm_fbpMailQ('x').items.length, adm_fbpMailGet('x', id, 0, true).ok && fbpMailQ_()[0].by];
  var lz = fbpMailQ_()[0].lease; out.lease = [adm_fbpMailDone('x', id, 'chk', '늦게 깬 화면', 'zzzz').stale, fbpMailQ_()[0].st, !!lz];
  var hold0 = readAll_(SH.MAILLOG).filter(function (o) { return o.status === MAIL_ST.HOLD && o.kind === '미회수 사진'; }).length;
  out.chk = [adm_fbpMailDone('x', id, 'chk', '못 읽은 줄 2개', lz).ok, adm_fbpMailQ('x').items[0].st, adm_fbpMailQ('x').items[0].msg, adm_fbpMailGet('x', id, 0, true).busy, adm_fbpMailGet('x', id, 0, false).b64 === pdf('a')];
  out.hold = readAll_(SH.MAILLOG).filter(function (o) { return o.status === MAIL_ST.HOLD && o.kind === '미회수 사진'; }).length - hold0;
  var n0 = readAll_(SH.MAILLOG).filter(function (o) { return o.status === MAIL_ST.SAVED && o.kind === '미회수 사진'; }).length;
  out.done = [adm_fbpMailDone('x', id, 'done', '새로 3 · 이미 있음 0').ok, adm_fbpMailQ('x').items.length, adm_fbpMailGet('x', id, 0, true).done, readAll_(SH.MAILLOG).filter(function (o) { return o.status === MAIL_ST.SAVED && o.kind === '미회수 사진'; }).length - n0, adm_fbpMailDone('x', id, 'done', '').already];
  out.badId = [adm_fbpMailGet('x', 'nope', 0, true).ok, adm_fbpMailDone('x', 'nope', 'done', '').ok];
  var big = ''; for (var i = 0; i < 6000; i++) big += 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';
  var bb = pdf(big); var g2 = api_mailFile('k812', F({ msgId: 'g2', name: '프레시백 비정상 사진_러너_20261210.pdf', b64: bb })); var id2 = adm_fbpMailQ('x').items[0].id;
  var s = '', n = 1; for (var p = 0; p < n; p++) { var r = adm_fbpMailGet('x', id2, p, p === 0); n = r.parts; s += r.b64; }
  out.big = [g2.status, n, s === bb, bb.length, adm_fbpMailGet('x', id2, 9, false).ok];
  // (S812-2) 같은 계정 두 화면 · 놓아 주기 · 3번 실패 · 빼기 · 큰 파일 알림 · 긴 이름
  var g3 = api_mailFile('k812', F({ msgId: 'g3', b64: pdf('c'), name: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa 프레시백 비정상 사진_러너.pdf' }));
  var it3 = fbpMailQ_().filter(function (x) { return x.msgId === 'g3'; })[0]; var id3 = it3.id;
  WHO = 'adm1'; var c1 = adm_fbpMailGet('x', id3, 0, true), c2 = adm_fbpMailGet('x', id3, 0, true);
  out.same = [g3.status, /\.pdf$/.test(it3.name), it3.name.length <= 110, !!c1.lease, c2.busy === true];
  out.free = [adm_fbpMailDone('x', id3, 'free', '읽기 도구 실패', c1.lease).ok, fbpMailQ_().filter(function (x) { return x.id === id3; })[0].st];
  for (var t = 0; t < 2; t++) { var cc = adm_fbpMailGet('x', id3, 0, true); adm_fbpMailDone('x', id3, 'free', 'x', cc.lease); }
  var c4 = adm_fbpMailGet('x', id3, 0, true); var x3 = fbpMailQ_().filter(function (x) { return x.id === id3; })[0];
  out.tries = [c4.busy === true, x3.st, /3번/.test(x3.msg)];
  var fid3 = x3.fid; out.skip = [adm_fbpMailDone('x', id3, 'skip', '뺌').ok, fbpMailQ_().filter(function (x) { return x.id === id3; })[0].st, DriveApp.getFileById(fid3).getSize(), adm_fbpMailQ('x').items.filter(function (x) { return x.id === id3; }).length];
  var tb = api_mailFile('k812', F({ msgId: 'g4', b64: '', tooBig: true, name: '프레시백 비정상 사진_큰것.pdf' }));
  out.big2 = [tb.status, readAll_(SH.MAILLOG).some(function (o) { return /너무 커서/.test(o.detail || ''); })];
  out.fin = [adm_fbpMailGet('x', id3, 0, true).done, adm_fbpMailGet('x', id3, 0, false).done];
  var fl = api_mailFile('k812', F({ msgId: 'g5', b64: '', failed: true, name: '프레시백 비정상 사진_러너_x.pdf' }));
  out.failed = [fl.status, readAll_(SH.MAILLOG).some(function (o) { return /여러 번 보내지 못해/.test(o.detail || ''); })];
  var longName = '프레시백 비정상 사진_러너_' + new Array(130).join('가') + '.pdf'; var ln = api_mailFile('k812', F({ msgId: 'g6', b64: pdf('long'), name: longName }));
  var lx = fbpMailQ_().filter(function (x) { return x.msgId === 'g6'; })[0]; out.longN = [ln.status, !!lx && /\.pdf$/.test(lx.name)];
  if (lx) { var gq = fbpMailQ_(); gq.forEach(function (x) { if (x.msgId === 'g6') { x.size = 999999; } }); fbpMailQPut_(gq); var gg = adm_fbpMailGet('x', lx.id, 0, true); var st1 = fbpMailQ_().filter(function (x) { return x.msgId === 'g6'; })[0].st; var fr = adm_fbpMailDone('x', lx.id, 'free', '열 수 없음', gg.lease); out.gone = [gg.ok, !!gg.lease, st1, fr.ok && fbpMailQ_().filter(function (x) { return x.msgId === 'g6'; })[0].st, DriveApp.getFileById(lx.fid).getSize() > 0]; }
  var fq = fbpMailQ_(); for (var fi = 0; fi < 30; fi++) fq.push({ id: 'full' + fi, st: 'new', at: nowText_(), name: 'x.pdf', fid: '' }); fbpMailQPut_(fq);
  var fullR = api_mailFile('k812', F({ msgId: 'g7', b64: pdf('full7') })); out.full = [fullR.ok, fullR.code];
  fbpMailQPut_(fbpMailQ_().filter(function (x) { return !/^full/.test(x.id); }));
  out.rd = FS_READ_FNS.indexOf('adm_fbpMailQ') >= 0;
  // (S812) 3개월 보관 · 메일 PDF 지우기
  var fol = fbpFolder_(), mk = function (t) { return fol.createFile(Utilities.newBlob('\u00ff\u00d8' + t, 'image/jpeg', t + '.jpg')).getId(); };
  var oldD = ymd_(new Date(Date.now() - 100 * 864e5)), newD = ymd_(new Date(Date.now() - 10 * 864e5)), shared = mk('sh');
  var R = function (k, d, m) { return { key: k, date: d, shift: '주간', camp: '인천7', code: '703A', route: '703A', mh: 'h' + k + 'aaaaaaaaaa', dh: 'h' + k + 'bbbbbbbbbb', m: m || mk(k + 'm'), mt: mk(k + 'mt'), d: mk(k + 'd'), dt: mk(k + 'dt'), file: 'x.pdf', hide: '', ups: 'u1', hidAt: '' }; };
  appendObjs_(SH.RFBP, [R('O1', oldD), R('O2', oldD), R('O3', oldD), R('N1', newD), R('O4', oldD, shared), R('N2', newD, shared), R('O5', oldD)]);
  appendObjs_(SH.DREQ, [{ id: 'dq1', typeId: 'fbp', fbpKey: 'O2', status: DOC_ST.SUB }, { id: 'dq2', typeId: 'fbp', fbpKey: 'O3', status: DOC_ST.OK, svAt: nowText_() }, { id: 'dq3', typeId: 'fbp', fbpKey: 'O5', status: DOC_ST.OK }]);
  var q1 = fbpMailQ_(); q1.forEach(function (x) { if (x.st !== 'done' && x.st !== 'skip') { x.st = 'chk'; x.at = '2026-01-01 00:00:00'; } }); fbpMailQPut_(q1);
  var fid0 = fbpMailQ_()[0].fid;
  cache_().remove('fbpSweep'); fbpSweep_();
  var row = function (k) { return fbpAll_().filter(function (o) { return o.key === k; })[0]; }, sz = function (id) { return DriveApp.getFileById(id).getSize(); };
  out.phase1 = [row('O1').hide, row('O1').m !== '', sz(row('O1').m) > 0, fbpMailQ_().map(function (x) { return x.st + (x.wiped ? '*' : ''); }).join(',')];
  fbpAll_().forEach(function (o) { if (o.hide === 'Y') writeFields_(SH.RFBP, o._row, { hidAt: '2026-01-01 00:00:00' }); });
  cache_().remove('fbpSweep'); fbpSweep_();
  var o1 = row('O1'), o2 = row('O2'), o3 = row('O3'), n1 = row('N1'), o4 = row('O4'), o5 = row('O5');
  out.keep = [o1.m, o1.hide, o2.m !== '' && o2.hide, o3.m, n1.m !== '' && n1.hide, o4.m, sz(shared) > 0, o5.m !== '' && o5.hide];
  var ph = null; try { ph = adm_fbpPhoto('x', 'O3', 'm'); } catch (e) { ph = { msg: String(e.message) }; } out.ph = ph.msg || '';
  out.mailW = [sz(fid0), fbpMailQ_().map(function (x) { return x.st + (x.wiped ? '*' : ''); }).join(','), adm_fbpMailQ('x').items.length];
} catch (e) { out.err = String(e.stack || e).slice(0, 600); }
JSON.stringify(out);`);
  if (a.err) { console.log('ERR', a.err); process.exitCode = 1; return; }
  ok(a.key === 'KEY', '1 수집 키가 틀리면 막음 ' + a.key);
  ok(a.from === '쿠팡 파일 아님', '2 쿠팡LS 가 보낸 메일이 아니면 건너뜀 ' + a.from);
  ok(a.name === '쿠팡 파일 아님', '3 프레시백 사진 PDF 이름이 아니면 건너뜀 ' + a.name);
  ok(a.notPdf[0] === '쿠팡 파일 아님' && a.notPdf[1] === 2, '4 PDF 가 아니면 건너뛰고 기록 ' + JSON.stringify(a.notPdf));
  ok(a.good[0] && a.good[1] === '받음' && a.good[2] === '미회수 사진' && a.good[3] === 1 && a.good[4] === 3, '5 받아 두고 수집 기록에 남김 ' + JSON.stringify(a.good));
  ok(a.dup[0] && a.dup[1] && a.dup[2] === 1, '6 같은 메일 · 같은 파일 내용은 다시 받지 않음 ' + JSON.stringify(a.dup));
  ok(a.xlsxSkip === '쿠팡 파일 아님', '7 다른 첨부는 예전처럼 ' + a.xlsxSkip);
  ok(a.q[0] === 1 && a.q[1] === 'new' && /프레시백/.test(a.q[2]) && !a.q[3] && !a.q[4], '8 관리자 목록: 새 PDF 1개 (파일 번호 · 지문은 안 보냄) ' + JSON.stringify(a.q));
  ok(a.get[0] && a.get[1] === 1 && a.get[2] && a.get[3] > 0 && a.get[4] === 'busy' && a.get[5] === 'adm1', '9 받기 = 이 PC 가 맡음 (busy) · 내용 그대로 ' + JSON.stringify(a.get));
  ok(a.other[0] === true && a.other[1] === 0, '10 다른 PC 는 맡은 것을 건드리지 않음 ' + JSON.stringify(a.other));
  ok(a.stale[0] === 1 && a.stale[1] === 'adm2', '11 15분 넘게 멈춘 것은 다른 PC 가 이어 맡음 ' + JSON.stringify(a.stale));
  ok(a.lease[0] === true && a.lease[1] === 'busy' && a.lease[2], '12a 맡은 표(lease)가 다르면 확인 필요로 못 바꿈 ' + JSON.stringify(a.lease));
  ok(a.hold === 1, '12b 확인 필요는 수집 기록에 「확인 필요」로 남음 ' + a.hold);
  ok(a.chk[0] && a.chk[1] === 'chk' && /못 읽은/.test(a.chk[2]) && a.chk[3] === true && a.chk[4], '12 확인 필요 = 자동으로 다시 읽지 않고 손으로 올릴 때만 받음 ' + JSON.stringify(a.chk));
  ok(a.done[0] && a.done[1] === 0 && a.done[2] === true && a.done[3] === 1 && a.done[4] === true, '13 끝 표시 = 목록에서 빠지고 수집 기록에 「저장」 · 두 번 눌러도 한 번 ' + JSON.stringify(a.done));
  ok(a.badId[0] === false && a.badId[1] === false, '14 없는 번호는 안 됨');
  ok(a.big[0] === '받음' && a.big[1] === Math.ceil(a.big[3] / 3e6) && a.big[1] >= 2 && a.big[2] && a.big[4] === false, '15 큰 PDF 는 3MB 조각으로 나눠 받아 그대로 이어짐 · 없는 조각 번호는 안 됨 ' + JSON.stringify(a.big));
  ok(a.same[0] === '받음' && a.same[1] && a.same[2] && a.same[3] && a.same[4], '19 긴 이름도 .pdf 를 남김 · 같은 계정의 두 화면도 한 번만 맡음 ' + JSON.stringify(a.same));
  ok(a.free[0] && a.free[1] === 'new', '20 화면 사정으로 못 하면 놓아 줌 (다시 new) ' + JSON.stringify(a.free));
  ok(a.tries[0] && a.tries[1] === 'chk' && a.tries[2], '21 자동으로 3번 맡고도 못 끝내면 사람이 확인 ' + JSON.stringify(a.tries));
  ok(a.skip[0] && a.skip[1] === 'skip' && a.skip[2] > 0 && a.skip[3] === 0, '22 「자료 올리기」에서 빼면 다시 안 들어옴 (파일은 다음 정리 때 비움) ' + JSON.stringify(a.skip));
  ok(a.big2[0] === '확인 필요' && a.big2[1], '23 9MB 넘는 PDF 는 수집 기록에 알림 ' + JSON.stringify(a.big2));
  ok(a.full && a.full[0] === false && a.full[1] === 'FULL', '29 올리지 않은 PDF 가 30개면 FULL 로 알림 (수집기가 실패로 세지 않음) ' + JSON.stringify(a.full));
  ok(a.rd, '24 목록 보기는 읽기 전용 (FS_READ_FNS)');
  ok(a.phase1[0] === 'Y' && a.phase1[1] && a.phase1[2] && /old(?!\*)/.test(a.phase1[3]), '16a 1단계: 3개월 지난 줄 · 30일 지난 메일 PDF 는 먼저 숨김/끝 표시만 (파일은 그대로) ' + JSON.stringify(a.phase1));
  ok(a.keep[7] === '', '16b 인정했지만 쿠팡 서베이를 아직 안 낸 소명 줄은 남김');
  ok(a.fin[0] === true && a.fin[1] === true, '25 뺀 것은 받기를 요청해도 끝났다고 ' + JSON.stringify(a.fin));
  ok(a.failed[0] === '확인 필요' && a.failed[1], '26 수집기가 여러 번 못 보낸 PDF 는 수집 기록에 알림 ' + JSON.stringify(a.failed));
  ok(a.longN[0] === '받음' && a.longN[1], '27 긴 이름도 앞의 「프레시백」 으로 알아봄 ' + JSON.stringify(a.longN));
  ok(a.gone && a.gone[0] === false && a.gone[1] && a.gone[2] === 'busy' && a.gone[3] === 'new' && a.gone[4], '28 파일을 열 수 없어도 끝내거나 지우지 않고 놓아 줌 (다음에 다시) ' + JSON.stringify(a.gone));
  ok(a.keep[0] === '' && a.keep[1] === 'Y' && a.keep[2] === '' && a.keep[3] === '' && a.keep[4] === '' && a.keep[5] === '' && a.keep[6], '16 PDD 3개월 지난 줄은 사진을 지우고 숨김 · 확인 안 한 소명 줄은 남김 · 확인 끝난 소명 줄은 지움 · 최근 줄 · 함께 쓰는 사진은 그대로 ' + JSON.stringify(a.keep));
  ok(/보관 기간/.test(a.ph), '17 지운 사진을 열면 보관 기간이 지났다고 ' + a.ph);
  ok(a.mailW[0] === 0 && /^done\*,old\*,skip\*(,old\*)?$/.test(a.mailW[1]) && a.mailW[2] === 0, '18 메일 PDF: 다 올린 것 · 30일 지난 것은 저장소에서 비움 ' + JSON.stringify(a.mailW));
})();
