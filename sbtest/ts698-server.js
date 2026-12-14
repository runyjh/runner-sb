// S698 배번호 최종서류 3종을 자료 제출로: 허가 → 3칸 요청 · 칸마다 올림/확인 · 3칸 확인 완료여야 쿠팡 전달 대기 · 잠금 · 예전 신청서 옮기기 · 대신 올리기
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
  var mk = function (d, st, extra) { var id = uniqId_('BT'); appendObj_(SH.BIB, Object.assign({ id: id, driverId: String(d.id), name: d.name, status: st, kind: '신규', createdAt: todayText_(), updatedAt: nowText_() }, extra || {})); return id; };
  // 1 허가 → 최종서류 + 3칸 요청 · 알림 1건 (자료 제출로 열림)
  var b1 = mk(drv[0], BST.SUBMITTED);
  var r = adm_bibStatus('x', b1, 'approve', '89배1234');
  var rows = docRows_().filter(function (o) { return o.bibId === b1; });
  out.open = [r.ok, r.app.status, rows.length, rows.map(function (o) { return o.typeId; }).sort().join(','), rows[0].status, rows[0].keep, rows[0].due === ymd_(addDays_(parseYmd_(todayText_()), 7)), alerts.length, alerts[0].kind, alerts[0].jobId.indexOf('DOC-') === 0, r.app.stage, r.app.allOk];
  // 2 [최종서류 안내] 다시 눌러도 칸은 3개 그대로
  var n2 = adm_bibNotify('x', b1, 'final'); out.reNoti = [n2.ok, docRows_().filter(function (o) { return o.bibId === b1; }).length, alerts.length];
  // 3 기사앱: 홈 배번호 상자에는 최종서류가 안 옴 · 자료 제출에 3칸 · 한 장만
  var bm = api_bibMine('x'); out.bibMine = [bm.ok, bm.items.length, bm.prog[0].act, /자료 제출/.test(bm.prog[0].todo)];
  var m = api_docMine('x'); var mine = m.todo.filter(function (x) { return x.bibId === b1; }); out.mine = [mine.length, mine[0].max, !!mine[0].guide];
  var permit = rows.filter(function (o) { return o.typeId === 'bib_permit'; })[0].id, car = rows.filter(function (o) { return o.typeId === 'bib_car'; })[0].id, qual = rows.filter(function (o) { return o.typeId === 'bib_qual'; })[0].id;
  out.two = [api_docUp('x', permit, [{ data: png, mime: 'image/png' }, { data: png, mime: 'image/png' }], false).ok];
  var u1 = api_docUp('x', permit, [{ data: png, mime: 'image/png' }], false);
  var app1 = bibById_(b1);
  out.up = [u1.ok, u1.item.status, !!app1.docPermit, app1.docPermit === docFiles_(docById_(permit))[0], bibStage_(app1)];
  // 4 3칸 모두 올렸지만 확인 전 → 쿠팡 전달 대기 아님 · 메일 · 허가완료 막힘
  api_docUp('x', car, [{ data: png, mime: 'image/png' }], false); api_docUp('x', qual, [{ data: png, mime: 'image/png' }], false);
  app1 = bibById_(b1);
  out.notYet = [bibStage_(app1), bibFinalAll_(app1), adm_bibStatus('x', b1, 'sent', '').ok];
  // 5 칸마다 확인: 둘 확인 · 하나 다시 요청 → 아직 · 다시 올려 확인 → 쿠팡 전달 대기
  [permit, car].forEach(function (id) { adm_docCheck('x', id, true, '', docById_(id).ver); });
  var re = adm_docCheck('x', qual, false, '글자가 흐려요', docById_(qual).ver);
  app1 = bibById_(b1); out.partial = [re.ok, re.item.status, bibStage_(app1), docById_(permit).status, docById_(permit).purgeAt];
  var oldQ = docFiles_(docById_(qual))[0];
  var u2 = api_docUp('x', qual, [{ data: png, mime: 'image/png' }], false); docTick_();
  app1 = bibById_(b1);
  out.reup = [u2.ok, app1.docQual !== oldQ, app1.docQual === docFiles_(docById_(qual))[0], DriveApp.getFileById(docFileId_(oldQ)).isTrashed()];
  adm_docCheck('x', qual, true, '', docById_(qual).ver);
  app1 = bibById_(b1); var v1 = bibView_(app1);
  out.all = [bibStage_(app1), bibFinalAll_(app1), v1.allOk, v1.docSt.qual.st];
  // 6 확인 완료 칸은 못 바꿈 (기사 · 예전 앱 · 관리자 대신 올리기는 화면에서 숨김) · 배번호 요청은 취소 못 함
  out.lockOk = [api_docUp('x', permit, [{ data: png, mime: 'image/png' }], false).ok, api_bibDocUp('x', b1, 'permit', { data: png, mime: 'image/png' }).ok, adm_docCancel('x', car).ok];
  // 7 쿠팡에 보냄(허가) → 잠금: 다시 요청 · 다시 알림 막힘 · 기사 목록에서 할 일로 안 뜸
  var s7 = adm_bibStatus('x', b1, 'sent', '');
  out.sent = [s7.ok, bibById_(b1).status, adm_docCheck('x', car, false, '다시', docById_(car).ver).ok, adm_docRemind('x', car).ok, api_docMine('x').todo.filter(function (x) { return x.bibId === b1; }).length];
  // 8 관리자 대신 올리기: 바로 확인 완료 / 제출됨 · 지우면 다시 요청함
  var b2 = mk(drv[1], BST.SUBMITTED); adm_bibStatus('x', b2, 'approve', '89배5678');
  var d1 = adm_bibDocUp('x', b2, 'permit', { data: png, mime: 'image/png' }, true), d2 = adm_bibDocUp('x', b2, 'car', { data: png, mime: 'image/png' }, false);
  var st2 = bibDocSt_(bibById_(b2));
  out.proxy = [d1.ok, d2.ok, st2.permit.st, st2.car.st, st2.qual.st, d1.app.docSt.permit.st];
  var d3 = adm_bibDocUp('x', b2, 'car', null); st2 = bibDocSt_(bibById_(b2));
  out.proxyDel = [d3.ok, st2.car.st, bibById_(b2).docCar];
  // 열람 권한 없는 관리자는 바로 확인 완료 못 함
  var cfg = adm_docCfg('x'); adm_docCfgSave('x', { types: cfg.types, viewers: [A1.id], rev: docCfg_().rev });
  ME = { name: '다른', id: 'a2', loginId: 'adm2' };
  out.proxyNoView = [adm_bibDocUp('x', b2, 'qual', { data: png, mime: 'image/png' }, true).ok, adm_bibDocUp('x', b2, 'car', { data: png, mime: 'image/png' }, false).ok, adm_bibDocUp('x', b2, 'permit', null).ok, adm_bibDoc('x', b2, 'permit').ok];
  ME = A1; adm_docCfgSave('x', { types: cfg.types, viewers: [], rev: docCfg_().rev });
  // 8-2 확인 완료 칸은 관리자도 바꾸거나 지우지 못함 · 빈 파일은 지우기로 처리되지 않음 · 쿠팡 전달 건너뛰기(force) 없음
  out.okLock = [adm_bibDocUp('x', b2, 'permit', { data: png, mime: 'image/png' }, false).ok, adm_bibDocUp('x', b2, 'permit', null).ok, adm_bibDocUp('x', b2, 'qual', { data: '' }, false).ok, bibDocSt_(bibById_(b2)).qual.st, adm_bibStatus('x', b2, 'sent', 'force').ok, adm_bibDoc('x', b2, 'permit').ok];
  // 9 자료 제출 「요청 보내기」에서 배번호: 최종서류 신청서가 없는 기사는 막음 · 있으면 이미 있는 칸은 그대로
  who = drv[2].id;
  out.reqNo = [adm_docReq('x', { driverIds: [drv[2].id], typeId: 'bib' }).ok];
  var b3 = mk(drv[2], BST.FINAL, { plateNo: '89배9999', approvedAt: todayText_() }); var al0 = alerts.length;
  var q1 = adm_docReq('x', { driverIds: [drv[2].id], typeId: 'bib' }), q2 = adm_docReq('x', { driverIds: [drv[2].id], typeId: 'bib' });
  out.req = [q1.ok, q1.n, q2.ok, q2.n, alerts.length - al0, docRows_().filter(function (o) { return o.bibId === b3; }).length];
  out.reqBadType = [adm_docReq('x', { driverIds: [drv[2].id], typeId: 'bib_permit' }).ok, adm_docCfgSave('x', { types: cfg.types.concat([{ id: 'bib_x', name: '가짜' }]), rev: docCfg_().rev }).ok];
  // 10 예전 방식 신청서 옮기기: 3종 다 있으면 확인 완료 · 일부만 있으면 그 칸 제출됨 · 알림 없음 · 기한 없음
  var f1 = DriveApp.createFolder('예전 배번호').createFile(Utilities.newBlob(Utilities.base64Decode(png), 'image/png', 'old.png')).getUrl();
  var b4 = mk(drv[0], BST.FINAL, { docPermit: f1, docCar: f1, docQual: f1 }), b5 = mk(drv[1], BST.FINAL, { docPermit: f1 });
  out.legacy = [bibFinalAll_(bibById_(b4)), bibFinalAll_(bibById_(b5)), adm_bibStatus('x', b4, 'sent', '').ok];
  CacheService.getScriptCache().remove('docTick'); var al1 = alerts.length; docTick_();
  var s4 = bibDocSt_(bibById_(b4)), s5 = bibDocSt_(bibById_(b5));
  out.mig = [s4.permit.st, s4.car.st, s4.qual.st, bibStage_(bibById_(b4)), s5.permit.st, s5.car.st, bibStage_(bibById_(b5)), alerts.length - al1, docRows_().filter(function (o) { return o.bibId === b5; })[0].due];
  CacheService.getScriptCache().remove('docTick'); docTick_();
  out.migOnce = [docRows_().filter(function (o) { return o.bibId === b4; }).length];
  // 10-2 칸 하나가 빠진(취소된) 신청서 → 5분 작업이 그 칸만 새로 (한 시간 기다리지 않음)
  var lost = docRows_().filter(function (o) { return o.bibId === b5 && o.typeId === 'bib_qual'; })[0]; writeFields_(SH.DREQ, lost._row, { status: DOC_ST.CANCEL });
  docTick_(); var s5b = bibDocSt_(bibById_(b5));
  out.heal = [docRows_().filter(function (o) { return o.bibId === b5 && o.status !== DOC_ST.CANCEL; }).length, s5b.qual.st, s5b.permit.st];
  // 10-3 예전 3종 신청서를 [다시 알림]이 먼저 열어도 확인 완료로 옮김 · S698 전에 허가완료된 신청서는 파일로 판단 (메일 다시 보내기)
  var b7 = mk(drv[1], BST.FINAL, { docPermit: f1, docCar: f1, docQual: f1 }), b8 = mk(drv[1], BST.APPROVED, { docPermit: f1, docCar: f1, docQual: f1 });
  var n7 = adm_bibNotify('x', b7, 'final'); var s7b = bibDocSt_(bibById_(b7));
  out.order = [n7.ok, s7b.permit.st, s7b.qual.st, n7.app.allOk, bibFinalAll_(bibById_(b8)), docRows_().filter(function (o) { return o.bibId === b8; }).length];
  // 10-4 기사 정보가 없는 신청서는 옮길 대상에서 빠짐 (5분 작업이 계속 잡지 않게)
  appendObj_(SH.BIB, { id: 'BNODRV', driverId: 'NOPE', name: '없음', status: BST.FINAL, kind: '신규' }); out.nodrv = [docBibMissing_().some(function (b) { return b.id === 'BNODRV'; })];
  // 11 재허가는 칸이 생기지 않음
  var b6 = mk(drv[0], BST.SUBMITTED, { kind: '재허가' }); adm_bibStatus('x', b6, 'approve', '89배1111');
  out.re6 = [bibById_(b6).status, docRows_().filter(function (o) { return o.bibId === b6; }).length];
  // 12 기사스케줄 표시 · 관리자 목록에 bibId
  var L = adm_docList('x'); out.list = [L.ok, L.items.filter(function (x) { return x.bibId === b2; }).length, (L.bibTypes || []).length];
} catch (e) { out.err = String(e && e.message || e) + ' ' + String(e && e.stack || '').slice(0, 600); }
JSON.stringify(out);`);
  if (a.err) console.log('ERR', a.err);
  ok(j(a.open) === j([true, '최종서류', 3, 'bib_car,bib_permit,bib_qual', '요청함', '0', true, 1, 'doc', true, '최종서류 대기', false]), '1 허가 → 3칸 요청 · 기한 7일 · 계속 보관 · 알림 1건(자료 제출) ' + j(a.open));
  ok(j(a.reNoti) === j([true, 3, 2]), '2 다시 안내해도 칸은 3개 그대로 (알림만) ' + j(a.reNoti));
  ok(j(a.bibMine) === j([true, 0, true, true]), '3 홈 배번호 상자 없음 · 진행현황은 자료 제출로 안내 ' + j(a.bibMine));
  ok(j(a.mine) === j([3, 1, true]), '4 기사 자료 제출에 3칸 · 한 장씩 · 안내문 ' + j(a.mine));
  ok(j(a.two) === j([false]), '5 배번호 칸은 두 장 못 올림');
  ok(j(a.up) === j([true, '제출됨', true, true, '최종서류 대기']), '6 올리면 신청서 칸도 그 파일 ' + j(a.up));
  ok(j(a.notYet) === j(['최종서류 대기', false, false]), '7 3칸 올렸어도 확인 전엔 쿠팡 전달 대기 아님 · 허가완료 막힘 ' + j(a.notYet));
  ok(j(a.partial) === j([true, '다시 요청', '최종서류 대기', '확인 완료', '']), '8 한 칸 다시 요청 → 아직 · 확인 칸은 지울 날 없음 ' + j(a.partial));
  ok(j(a.reup) === j([true, true, true, true]), '9 다시 올리면 신청서 칸도 새 파일 · 예전 파일 지움 ' + j(a.reup));
  ok(j(a.all) === j(['쿠팡 전달 대기', true, true, '확인 완료']), '10 3칸 모두 확인 완료 → 쿠팡 전달 대기 ' + j(a.all));
  ok(j(a.lockOk) === j([false, false, false]), '11 확인된 칸은 못 바꿈 · 배번호 요청은 취소 못 함 ' + j(a.lockOk));
  ok(j(a.sent) === j([true, '허가', false, false, 0]), '12 쿠팡 전달 뒤 잠금 ' + j(a.sent));
  ok(j(a.proxy) === j([true, true, '확인 완료', '제출됨', '요청함', '확인 완료']), '13 대신 올리기: 바로 확인 완료 / 제출됨 ' + j(a.proxy));
  ok(j(a.proxyDel) === j([true, '요청함', '']), '14 대신 올린 것 지우면 다시 요청함 ' + j(a.proxyDel));
  ok(j(a.proxyNoView) === j([false, false, false, false]), '15 열람 권한 없으면 대신 올리기 · 바꾸기 · 지우기 · 열기 모두 못 함 ' + j(a.proxyNoView));
  ok(j(a.okLock) === j([false, false, false, '요청함', false, true]), '15-2 확인 완료 칸 잠금 · 빈 파일 거절 · force 없음 ' + j(a.okLock));
  ok(j(a.reqNo) === j([false]), '16 최종서류 신청서가 없는 기사는 배번호 요청 못 함');
  ok(j(a.req) === j([true, 3, true, 0, 1, 3]), '17 자료 제출에서 배번호 요청 · 두 번 눌러도 3칸 · 알림 1건 ' + j(a.req));
  ok(j(a.reqBadType) === j([false, false]), '18 배번호 칸 하나만 요청 · bib_ 서류 번호 설정 막음 ' + j(a.reqBadType));
  ok(j(a.legacy) === j([false, false, false]), '19 옮기기 전에는 쿠팡 전달 대기 아님 (확인 없이 전달 막음) ' + j(a.legacy));
  ok(j(a.mig) === j(['확인 완료', '확인 완료', '확인 완료', '쿠팡 전달 대기', '제출됨', '요청함', '최종서류 대기', 0, '']), '20 옮기기: 다 있으면 확인 완료 · 일부는 제출됨 · 알림 · 기한 없음 ' + j(a.mig));
  ok(j(a.migOnce) === j([3]), '21 옮기기는 한 번만');
  ok(j(a.heal) === j([3, '요청함', '제출됨']), '21-2 빠진 칸만 5분 작업이 다시 만듦 ' + j(a.heal));
  ok(j(a.order) === j([true, '확인 완료', '확인 완료', true, true, 0]), '21-3 예전 3종은 누가 먼저 열어도 확인 완료 · 예전 허가완료는 파일로 ' + j(a.order));
  ok(j(a.nodrv) === j([false]), '21-4 기사 정보 없는 신청서는 옮기기 대상 아님');
  ok(j(a.re6) === j(['허가', 0]), '22 재허가는 칸이 안 생김 ' + j(a.re6));
  ok(j(a.list) === j([true, 3, 3]), '23 관리자 목록에 배번호 칸 · 종류 ' + j(a.list));
})();
