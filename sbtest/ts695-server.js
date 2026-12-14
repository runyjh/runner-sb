// S695 러너 사무실 자료 제출: 요청 → 기사 올림 → 확인 완료 / 다시 요청 · 설정 · 권한 · 보관 기간 지우기 · 다시 알림 · 스케줄 표시
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
(async () => {
  const a = await ev(`var out = {}, oa = requireAdmin_, ou = pmUser_, oal = pmAlertAdd_, op = pmPushLater_, alerts = [];
try {
  if (!props_().DOCS_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID', DriveApp.createFolder('시험 서류').getId()); _props = null; }
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name; }).slice(0, 2);
  out.nd = drv.length;
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; }); out.nadm = AD.length;
  var A1 = { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' }, ME = A1;
  requireAdmin_ = function () { return ME; };
  var who = drv[0].id; pmUser_ = function () { return { id: String(who) }; };
  pmAlertAdd_ = function (L) { alerts = alerts.concat(L); }; pmPushLater_ = function () {};
  var c0 = adm_docCfg('x'); out.def = [c0.ok, c0.types.length, c0.types[0].id, c0.types[0].sens, c0.types[0].keep, (c0.types[0].kinds || []).join(',')];
  // 1 요청 (2명) · 기한 auto = 진료확인서 3일
  var r1 = adm_docReq('x', { driverIds: [drv[0].id, drv[1].id], typeId: 'med', reason: '12/11 결근', date: '2032-03-02', issueId: 'IS-1', due: 'auto' });
  out.req = [r1.ok, r1.n, r1.dup, r1.items[0].status, r1.items[0].due === ymd_(addDays_(parseYmd_(todayText_()), 3)), alerts.length, alerts[0] && alerts[0].kind, alerts[0] && alerts[0].jobId.indexOf('DOC-') === 0];
  var r1b = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'med', reason: '다시', date: '2032-03-02', issueId: 'IS-1', due: 'auto' });
  out.dup = [r1b.n, r1b.dup];
  var id = r1.items.filter(function (x) { return x.driverId === String(drv[0].id); })[0].id;
  // 2 기사 목록 · 동의 없이 못 올림 · 사진 2장 올림
  var m = api_docMine('x'); out.mine = [m.ok, m.todo.length, m.done.length, !!m.todo[0].guide, m.todo[0].sens, 'files' in m.todo[0]];
  var png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var e1 = ''; try { api_docUp('x', id, [{ data: png, mime: 'image/png' }], false); } catch (e) { e1 = String(e.message || e); }
  var u0 = api_docUp('x', id, [{ data: png, mime: 'image/png' }], false); out.noConsent = [u0.ok, u0.msg || e1];
  var e2 = api_docUp('x', id, [{ data: Utilities.base64Encode(Utilities.newBlob('hello').getBytes()), mime: 'image/png' }], true); out.badMime = [e2.ok];
  var u1 = api_docUp('x', id, [{ data: png, mime: 'image/png' }, { data: png, mime: 'image/png' }], true);
  out.up = [u1.ok, u1.item.status, u1.item.n, !!u1.item.consentAt];
  var html = Utilities.base64Encode(Utilities.newBlob('<html><script>alert(1)</script></html>').getBytes());
  out.fake = [api_docUp('x', id, [{ data: html, mime: 'image/png' }], true).ok, api_docUp('x', id, [{ data: png, mime: 'image/png' }], 'false').ok];
  out.folder = DriveApp.getFileById(docFileId_(docFiles_(docById_(id))[0])).getParents().next().getName();
  out.staleVer = [adm_docCheck('x', id, true, '', 0).ok, u1.item.ver];
  // 다른 기사는 남의 요청에 못 올림
  who = drv[1].id; var e3 = api_docUp('x', id, [{ data: png, mime: 'image/png' }], true); out.other = [e3.ok]; who = drv[0].id;
  // 3 관리자 목록 · 열기 · 다시 요청 · 다시 올림 · 확인 완료
  var L = adm_docList('x'); out.list = [L.ok, L.items.length >= 2, L.canView, L.items.filter(function (x) { return x.id === id; })[0].status];
  var f = adm_docFile('x', id, 1); out.file = [f.ok, f.n, f.i, f.mime];
  var c1 = adm_docCheck('x', id, false, ''); out.reNoMsg = [c1.ok];
  api_docSeen('x'); writeFields_(SH.DREQ, docById_(id)._row, { seenAt: nowText_() });
  var c2 = adm_docCheck('x', id, false, '번호판이 안 보여요', 1); out.re = [c2.ok, c2.item.status, c2.item.reMsg, alerts.length, c2.item.seenAt];
  var urlsBefore = docFiles_(docById_(id));
  var u2 = api_docUp('x', id, [{ data: png, mime: 'image/png' }], true); var tr0 = DriveApp.getFileById(docFileId_(urlsBefore[0])).isTrashed(); docTick_();
  out.up2 = [u2.ok, u2.item.n, tr0, DriveApp.getFileById(docFileId_(urlsBefore[0])).isTrashed(), DriveApp.getFileById(docFileId_(urlsBefore[0])).getSize(), docById_(id).trash];
  out.noVer = adm_docCheck('x', id, true).ok; var c3 = adm_docCheck('x', id, true, '', u2.item.ver); out.okd = [c3.ok, c3.item.status, c3.item.purgeAt === ymd_(addDays_(parseYmd_(todayText_()), 90))];
  var u3 = api_docUp('x', id, [{ data: png, mime: 'image/png' }], true); out.afterOk = [u3.ok];
  var m2 = api_docMine('x'); out.mine2 = [m2.todo.length, m2.done.length, m2.done[0].status];
  // 4 열람 권한: 지정 관리자만 (나 빼면 저장 안 됨)
  var cfg = adm_docCfg('x');
  var s1 = adm_docCfgSave('x', { types: cfg.types, viewers: ['a9'], rev: docCfg_().rev }); out.viewMe = [s1.ok];
  var s2 = adm_docCfgSave('x', { types: cfg.types, viewers: [A1.id], rev: docCfg_().rev }); out.view = [s2.ok, s2.viewers.join(',') === A1.id];
  ME = { name: '다른', id: 'a2', loginId: 'adm2' };
  out.noView = [adm_docFile('x', id, 0).ok, adm_docList('x').canView];
  out.noSelfAdd = [adm_docCfgSave('x', { types: cfg.types, viewers: [A1.id, 'a2'], rev: docCfg_().rev }).ok, adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: docCfg_().rev }).ok, adm_docCfgSave('x', { types: cfg.types, viewers: [A1.id], rev: docCfg_().rev }).ok, adm_docCheck('x', id, true, '', 9).ok];
  ME = A1;
  var okCfg = appSet_().docCfg; appSetPut_('docCfg', '{broken', 't'); out.brokenCfg = [adm_docFile('x', id, 0).ok, adm_docList('x').canView]; appSetPut_('docCfg', okCfg, 't');
  adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: docCfg_().rev });
  // 5 보관 기간 지나면 파일 지움 (확인 완료 · purgeAt 오늘 이하)
  writeFields_(SH.DREQ, docById_(id)._row, { purgeAt: todayText_() });
  var keepUrls = docFiles_(docById_(id));
  out.expired = adm_docFile('x', id, 0).ok; // 지울 날이 지나면 지우기 전이라도 못 엶
  cache_().remove('docTick'); docTick_(); var mid = DriveApp.getFileById(docFileId_(keepUrls[0])).getSize() > 0; docTick_();
  var o = docById_(id); out.purge = [docFiles_(o).length, !!o.purgedAt, mid, DriveApp.getFileById(docFileId_(keepUrls[0])).isTrashed(), adm_docFile('x', id, 0).ok, DriveApp.getFileById(docFileId_(keepUrls[0])).getSize(), o.trash];
  // 6 다시 알림 (기한 하루 전 · 9~21시) · 수동 다시 알림 · 취소
  var other = r1.items.filter(function (x) { return x.driverId === String(drv[1].id); })[0].id;
  writeFields_(SH.DREQ, docById_(other)._row, { due: ymd_(addDays_(parseYmd_(todayText_()), 1)) });
  var n00 = alerts.length; cache_().remove('docTick'); docTick_(); out.sameDay = alerts.length - n00; // 오늘 보낸 요청은 바로 또 알리지 않음
  writeFields_(SH.DREQ, docById_(other)._row, { reqAt: ymd_(addDays_(parseYmd_(todayText_()), -1)) + ' 10:00:00' });
  var n0 = alerts.length, hh = Number(nowText_().slice(11, 13));
  cache_().remove('docTick'); docTick_();
  out.remind = [alerts.length - n0, hh >= 9 && hh < 21];
  var rm = adm_docRemind('x', other); out.remindBtn = [rm.ok];
  out.marks = docSchMarks_(['2032-03-02'])[String(drv[1].id)];
  var cx = adm_docCancel('x', other); out.cancel = [cx.ok, docById_(other).status, adm_docList('x').items.some(function (x) { return x.id === other; })];
  var cu = api_docUp, wa = who; who = drv[0].id; var r9 = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'etc', reason: '취소 시험' }); var id9 = r9.items[0].id; api_docUp('x', id9, [{ data: png, mime: 'image/png' }], true); var f9 = docFiles_(docById_(id9))[0];
  adm_docCancel('x', id9); var p0 = !!docById_(id9).purgedAt; docTick_(); out.cancelPurge = [p0, !!docById_(id9).purgedAt, DriveApp.getFileById(docFileId_(f9)).getSize(), docById_(id9).trash]; who = wa;
  // 7 알림 메뉴: 자료 알림은 품앗이 메뉴가 꺼져도 감
  out.menu = alertMenuOf_({ kind: 'doc', jobId: 'DOC-x' });
  // 8 설정 검사
  var oldRev = docCfg_().rev; adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: oldRev }); out.staleRev = adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: oldRev }).ok;
  out.badCfg = [adm_docCfgSave('x', { types: [], rev: docCfg_().rev }).ok, adm_docCfgSave('x', { types: [cfg.types[0], cfg.types[0]], rev: docCfg_().rev }).ok];
  var bad = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'nope' }); out.badType = [bad.ok];
  var past = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'etc', due: '2001-01-01' }); out.pastDue = [past.ok];
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 500); }
finally { requireAdmin_ = oa; pmUser_ = ou; pmAlertAdd_ = oal; pmPushLater_ = op; }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  const j = (x) => JSON.stringify(x);
  ok(a.nd === 2, '0 시험 기사 2명');
  ok(j(a.def) === j([true, 5, 'med', true, 90, '질병,부상']), '1 기본 설정: 진료확인서 민감 · 90일 · 질병/부상 연결 ' + j(a.def));
  ok(j(a.req) === j([true, 2, 0, '요청함', true, 2, 'doc', true]), '2 두 명에게 요청 · 기한 3일 · 알림 2건 (doc) ' + j(a.req));
  ok(j(a.dup) === j([0, 1]), '3 같은 이슈 요청은 또 만들지 않음 ' + j(a.dup));
  ok(j(a.mine) === j([true, 1, 0, true, true, false]), '4 기사 목록: 내 것만 · 안내문 · 파일 주소 안 보냄 ' + j(a.mine));
  ok(a.noConsent && a.noConsent[0] === false && /동의/.test(a.noConsent[1]), '5 민감 서류는 동의 없이 못 올림 ' + j(a.noConsent));
  ok(j(a.badMime) === j([false]), '6 사진 · PDF 말고는 못 올림');
  ok(j(a.up) === j([true, '제출됨', 2, true]), '7 두 장 올림 → 제출됨 · 동의 시각 ' + j(a.up));
  ok(j(a.other) === j([false]), '8 다른 기사는 남의 요청에 못 올림');
  ok(j(a.fake) === j([false, false]), '7-2 PNG 로 속인 HTML · 동의 "false" 글자는 막음 ' + j(a.fake));
  ok(/러너 사무실 자료 제출/.test(a.folder), '7-3 기사 서류 폴더가 아닌 따로 둔 폴더에 저장 ' + j(a.folder));
  ok(j(a.staleVer) === j([false, 1]), '7-4 관리자가 본 것과 다른 제출본은 확인 안 됨 ' + j(a.staleVer));
  ok(j(a.list) === j([true, true, true, '제출됨']), '9 관리자 목록 ' + j(a.list));
  ok(j(a.file) === j([true, 2, 1, 'image/png']), '10 둘째 장 열기 ' + j(a.file));
  ok(j(a.reNoMsg) === j([false]), '11 다시 요청은 사유가 있어야 함');
  ok(a.re && a.re[0] && a.re[1] === '다시 요청' && a.re[2] === '번호판이 안 보여요' && a.re[3] === 3 && a.re[4] === '', '12 다시 요청 → 기사에게 알림 · 「봤음」 지움 ' + j(a.re));
  ok(j(a.up2) === j([true, 1, false, true, 0, '']), '13 다시 올리면 예전 파일은 저장 뒤 5분 작업이 내용까지 지움 ' + j(a.up2));
  ok(a.noVer === false, '13-2 열어 본 제출번호 없이는 확인 완료 안 됨');
  ok(j(a.okd) === j([true, '확인 완료', true]), '14 확인 완료 → 90일 뒤 지울 날 ' + j(a.okd));
  ok(j(a.afterOk) === j([false]), '15 확인 완료 뒤에는 못 바꿈');
  ok(j(a.mine2) === j([0, 1, '확인 완료']), '16 기사 목록: 낸 서류로 ' + j(a.mine2));
  ok(j(a.viewMe) === j([false]), '17 열람할 사람에서 나를 빼면 저장 안 됨');
  ok(j(a.view) === j([true, true]), '18 열람: 지정 관리자만 ' + j(a.view));
  ok(j(a.noView) === j([false, false]), '19 지정 안 된 관리자는 못 엶 ' + j(a.noView));
  ok(j(a.noSelfAdd) === j([false, false, false, false]), '19-2 명단 밖 관리자는 설정을 못 바꾸고 확인도 못 함 ' + j(a.noSelfAdd));
  ok(j(a.brokenCfg) === j([false, false]), '19-3 설정이 깨지면 아무도 못 엶 ' + j(a.brokenCfg));
  ok(a.expired === false, '20-0 지울 날이 지난 파일은 못 엶');
  ok(j(a.purge) === j([0, true, true, true, false, 0, '']), '20 보관 기간이 지나면 다음 5분 작업이 파일 내용까지 지움 · 기록은 남음 ' + j(a.purge));
  ok(a.sameDay === 0, '20-2 오늘 보낸 요청은 다시 알림 안 함 ' + a.sameDay);
  ok(a.remind && (a.remind[1] ? a.remind[0] === 1 : a.remind[0] === 0), '21 기한 하루 전 다시 알림 (9~21시만) ' + j(a.remind));
  ok(j(a.remindBtn) === j([true]), '22 수동 다시 알림');
  ok(a.marks && a.marks['2032-03-02'] && a.marks['2032-03-02'].st === '요청함', '23 스케줄 칸 표시 ' + j(a.marks));
  ok(j(a.cancel) === j([true, '취소', false]), '24 취소하면 목록에서 빠짐 ' + j(a.cancel));
  ok(j(a.cancelPurge) === j([false, true, 0, '']), '24-2 취소한 파일은 실제로 지운 뒤에만 지운 시각 ' + j(a.cancelPurge));
  ok(a.menu === '', '25 자료 알림은 메뉴 꺼짐과 상관없음');
  ok(j(a.badCfg) === j([false, false]), '26 빈 설정 · 겹친 종류 저장 안 됨');
  ok(a.staleRev === false, '26-2 예전 화면으로는 설정을 덮어쓰지 못함');
  ok(j(a.badType) === j([false]) && j(a.pastDue) === j([false]), '27 없는 종류 · 지난 기한 막음');
})();
