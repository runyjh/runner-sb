// S706 고정 서류 5종(자격증 · 면허증 · 사업자 · 자동차 · 외국인)을 자료 제출로: 요청 · 한 장 · 확인 완료 → 기사정보 › 서류 칸이 새 파일 (예전 파일은 폴더에 남음)
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const j = JSON.stringify;
(async () => {
  const a = await ev(`var out = {}, alerts = [];
try {
  if (!props_().DOCS_FOLDER_ID) { PropertiesService.getScriptProperties().setProperty('DOCS_FOLDER_ID', DriveApp.createFolder('시험 서류').getId()); _props = null; }
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name; }).slice(0, 3);
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  var A1 = { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' }, ME = A1;
  requireAdmin_ = function () { return ME; };
  var who = drv[0].id; pmUser_ = function () { return { id: String(who) }; };
  pmAlertAdd_ = function (L) { alerts = alerts.concat(L); }; pmPushLater_ = function () {};
  var png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  // 1 설정 · 목록에 고정 서류 5종 (설정 저장으로는 fix_ 못 만듦)
  var cfg = adm_docCfg('x'), L0 = adm_docList('x');
  out.types = [cfg.fixTypes.length, cfg.fixTypes.map(function (t) { return t.id; }).join(','), cfg.fixTypes[1].name, cfg.fixTypes[0].keep, L0.fixTypes.length,
    adm_docCfgSave('x', { types: cfg.types.concat([{ id: 'fix_x', name: '가짜' }]), rev: docCfg_().rev }).ok];
  // 2 면허증 갱신 요청 → 한 줄 · 기한 7일 · 알림 · 같은 서류 또 보내면 이유가 달라도 안 만듦
  var d0 = driverById_(drv[0].id), oldLic = str_(d0.docLicense);
  var r = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'fix_license', reason: '', due: 'auto' });
  var r2 = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'fix_license', reason: '만료', due: 'auto' });
  var id = r.items[0].id, o = docById_(id);
  out.req = [r.ok, r.n, o.type, o.keep, o.due === ymd_(addDays_(parseYmd_(todayText_()), 7)), alerts.length, r2.ok, r2.n, r2.dup, r.items[0].fix, r.items[0].max];
  // 3 기사정보 상세: 서류 칸별 열린 요청
  var det = detailOf_(driverById_(drv[0].id)); out.detail = [det.docReq.license && det.docReq.license.st, det.docReq.license && det.docReq.license.id === id, Object.keys(det.docReq).length];
  // 4 기사앱: 목록 · 안내문 · 한 장만
  var m = api_docMine('x').todo.filter(function (x) { return x.id === id; })[0];
  out.mine = [!!m, m && m.max, m && /운전면허증/.test(m.guide), api_docUp('x', id, [{ data: png, mime: 'image/png' }, { data: png, mime: 'image/png' }], false).ok];
  var u = api_docUp('x', id, [{ data: png, mime: 'image/png' }], false);
  // 올렸어도 확인 전에는 기사 서류 칸 그대로
  out.up = [u.ok, u.item.status, str_(driverById_(drv[0].id).docLicense) === oldLic, detailOf_(driverById_(drv[0].id)).docReq.license.st];
  // 5 열람 권한 없는 관리자는 확인 못 함 (서류 칸도 안 바뀜)
  adm_docCfgSave('x', { types: cfg.types, viewers: [A1.id], rev: docCfg_().rev });
  ME = { name: '다른', id: 'a2', loginId: 'adm2' };
  out.noView = [adm_docCheck('x', id, true, '', docById_(id).ver).ok, str_(driverById_(drv[0].id).docLicense) === oldLic];
  ME = A1; adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: docCfg_().rev });
  // 6 예전 제출번호로 확인 → 막힘 · 서류 칸 그대로
  out.stale = [adm_docCheck('x', id, true, '', 99).ok, str_(driverById_(drv[0].id).docLicense) === oldLic];
  // 7 확인 완료 → 기사 서류 칸이 새 파일 (기사 서류 폴더 · 자료 제출 파일과 다른 파일) · 예전 파일은 그대로 · 지울 날 없음 · 요청 표시 사라짐
  var c = adm_docCheck('x', id, true, '', docById_(id).ver), d1 = driverById_(drv[0].id), nl = str_(d1.docLicense), src = docFiles_(docById_(id))[0];
  var oldAlive = !oldLic || !DriveApp.getFileById(docFileId_(oldLic)).isTrashed();
  out.ok = [c.ok, c.item.status, c.item.purgeAt, nl !== oldLic && !!nl, nl !== src, !!c.fixDone, oldAlive, !!str_(d1.docFolder), Object.keys(detailOf_(d1).docReq).length,
    DriveApp.getFileById(docFileId_(nl)).getBlob().getBytes().length === Utilities.base64Decode(png).length];
  // 확인 완료한 고정 서류는 보관 기간이 지나도 지워지지 않음 (5분 작업)
  CacheService.getScriptCache().remove('docTick'); docTick_();
  out.keep = [docFiles_(docById_(id)).length, !DriveApp.getFileById(docFileId_(nl)).isTrashed()];
  // 8 다시 요청 → 기사 서류 칸 그대로 · 다시 올려 확인하면 새 파일
  var r3 = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'fix_car', due: 'auto' }), id3 = r3.items[0].id, oldCar = str_(driverById_(drv[0].id).docCar);
  api_docUp('x', id3, [{ data: png, mime: 'image/png' }], false);
  var re = adm_docCheck('x', id3, false, '흐려요', docById_(id3).ver);
  out.re = [re.ok, re.item.status, str_(driverById_(drv[0].id).docCar) === oldCar, detailOf_(driverById_(drv[0].id)).docReq.car.st];
  api_docUp('x', id3, [{ data: png, mime: 'image/png' }], false);
  var c3 = adm_docCheck('x', id3, true, '', docById_(id3).ver);
  out.re2 = [c3.ok, str_(driverById_(drv[0].id).docCar) !== oldCar];
  // 9 여러 기사에게 한 번에 · 취소 가능 (확인 전)
  var r4 = adm_docReq('x', { driverIds: [drv[1].id, drv[2].id], typeId: 'fix_biz', due: '' });
  out.multi = [r4.ok, r4.n, adm_docCancel('x', r4.items[0].id).ok, Object.keys(detailOf_(driverById_(drv[1].id)).docReq).length];
  // 9-2 반려한 뒤 예전 창에서 확인 완료 → 막힘 (기사 칸 그대로) · 관리자가 직접 바꾸면 열린 요청 닫힘 · 기사앱에서 바꿔도 닫힘
  var r6 = adm_docReq('x', { driverIds: [drv[0].id], typeId: 'fix_biz', due: '' }), id6 = r6.items[0].id, oldBiz = str_(driverById_(drv[0].id).docBiz);
  api_docUp('x', id6, [{ data: png, mime: 'image/png' }], false); var v6 = docById_(id6).ver;
  adm_docCheck('x', id6, false, '흐려요', v6);
  out.reOk = [adm_docCheck('x', id6, true, '', v6).ok, str_(driverById_(drv[0].id).docBiz) === oldBiz, docById_(id6).status];
  var up6 = adm_driverDocUp('x', drv[0].id, { biz: { data: png, mime: 'image/png' } });
  out.close = [up6.ok, docById_(id6).status, Object.keys(detailOf_(driverById_(drv[0].id)).docReq).length];
  // 9-3 S706 전 설정에서 fix_ 번호로 만든 일반 요청(이름이 다름)은 고정 서류로 보지 않음
  var fake = { id: 'DQFAKE', driverId: String(drv[0].id), name: 'x', typeId: 'fix_qual', type: '옛 일반 서류', icon: '', sens: '', status: DOC_ST.SUB, files: '[]', ver: 1 };
  out.legacyId = [docFixKey_(fake), docFixKey_(Object.assign({}, fake, { type: '화물운송종사자격증' }))];
  // 9-4 외국인등록증은 외국인 기사에게만
  out.alien = [adm_docReq('x', { driverIds: [drv[2].id], typeId: 'fix_alien', due: '' }).ok];
  // 9-5 확인 완료 응답의 rev (전 · 후)
  var r7 = adm_docReq('x', { driverIds: [drv[1].id], typeId: 'fix_car', due: '' }), id7 = r7.items[0].id; who = drv[1].id;
  api_docUp('x', id7, [{ data: png, mime: 'image/png' }], false); var b7 = rev_(driverById_(drv[1].id));
  var c7 = adm_docCheck('x', id7, true, '', docById_(id7).ver); who = drv[0].id;
  out.rev = [c7.fixRev.b === b7, c7.fixRev.a === rev_(driverById_(drv[1].id)), c7.fixRev.a !== b7];
  // 10 예전 일반 종류(설정 'fix' 등)는 그대로 여러 장
  var gen = cfg.types.filter(function (t) { return t.on; })[0];
  var r5 = adm_docReq('x', { driverIds: [drv[2].id], typeId: gen.id, reason: '시험', due: '' });
  out.gen = [r5.ok, r5.items[0].max, r5.items[0].fix];
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 600); }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  ok(j(a.types) === j([5, 'fix_qual,fix_license,fix_biz,fix_car,fix_alien', '운전면허증', 0, 5, false]), '1 고정 서류 5종 · 계속 보관 · 설정으로 fix_ 못 만듦 ' + j(a.types));
  ok(j(a.req) === j([true, 1, '운전면허증', '0', true, 1, true, 0, 1, 'license', 1]), '2 갱신 요청 1줄 · 기한 7일 · 알림 · 같은 서류 또 안 만듦 ' + j(a.req));
  ok(j(a.detail) === j(['요청함', true, 1]), '3 기사정보 상세에 칸별 요청 ' + j(a.detail));
  ok(j(a.mine) === j([true, 1, true, false]), '4 기사앱 목록 · 한 장만 ' + j(a.mine));
  ok(j(a.up) === j([true, '제출됨', true, '제출됨']), '5 올려도 확인 전엔 기사 서류 칸 그대로 ' + j(a.up));
  ok(j(a.noView) === j([false, true]), '6 열람 권한 없으면 확인 못 함 ' + j(a.noView));
  ok(j(a.stale) === j([false, true]), '7 예전 제출번호로 확인 막힘 ' + j(a.stale));
  ok(j(a.ok) === j([true, '확인 완료', '', true, true, true, true, true, 0, true]), '8 확인 완료 → 기사 서류 칸 새 파일 · 예전 파일 남음 ' + j(a.ok));
  ok(j(a.keep) === j([1, true]), '9 확인한 고정 서류는 지우지 않음 ' + j(a.keep));
  ok(j(a.re) === j([true, '다시 요청', true, '다시 요청']), '10 다시 요청 → 서류 칸 그대로 ' + j(a.re));
  ok(j(a.re2) === j([true, true]), '11 다시 올려 확인 → 새 파일 ' + j(a.re2));
  ok(j(a.multi) === j([true, 2, true, 0]), '12 여러 기사 · 확인 전 취소 ' + j(a.multi));
  ok(j(a.reOk) === j([false, true, '다시 요청']), '12-2 반려한 파일은 예전 창에서 확인 완료 못 함 ' + j(a.reOk));
  ok(j(a.close) === j([true, '취소', 0]), '12-3 관리자가 직접 바꾸면 열린 갱신 요청 닫힘 ' + j(a.close));
  ok(j(a.legacyId) === j(['', 'qual']), '12-4 예전 fix_ 번호 일반 요청은 고정 서류 아님 ' + j(a.legacyId));
  ok(j(a.alien) === j([false]), '12-5 외국인등록증은 외국인 기사만 ' + j(a.alien));
  ok(j(a.rev) === j([true, true, true]), '12-6 확인 완료 응답에 기사 rev 전 · 후 ' + j(a.rev));
  ok(j(a.gen) === j([true, 5, '']), '13 일반 종류는 그대로 여러 장 ' + j(a.gen));
})();
