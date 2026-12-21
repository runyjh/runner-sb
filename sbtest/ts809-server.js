// S809 프레시백 미회수 사진: 저장(같은 사진 한 번 · 같은 줄 한 번) · 기사 범위(소속 캠프 / 내 노선만) · 사진 보기 · 소명 → 자료 제출 · 인정/불인정 · 파일 지우기
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const J = ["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"];
(async () => {
  const a = await ev(`var out = {}, alerts = [], J = ${JSON.stringify(J)};
try {
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name && d.status === ST.ACTIVE && !isStaff_(d); }).slice(0, 2);
  out.nd = drv.length;
  writeFields_(SH.DRIVERS, findRow_(SH.DRIVERS, 'id', drv[0].id), { schCamp: '시험캠프1', baseRoute: '' });
  writeFields_(SH.DRIVERS, findRow_(SH.DRIVERS, 'id', drv[1].id), { schCamp: '시험캠프2', baseRoute: '' });
  try { cache_().removeAll && cache_().removeAll([]); } catch (e) {}
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  var ME = { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' };
  requireAdmin_ = function () { return ME; };
  var who = drv[0].id, c1 = '시험캠프2', b1 = ''; pmUser_ = function () { return { id: String(who) }; };
  pmAlertAdd_ = function (L) { alerts = alerts.concat(L); }; pmPushLater_ = function () {};
  admPushDoc_ = function () { out.admPush = (out.admPush || 0) + 1; };
  driverById_ = (function (f) { return function (id) { var d = f(id); if (d && String(d.id) === String(drv[0].id)) { d.schCamp = '시험캠프1'; d.baseRoute = ''; } if (d && String(d.id) === String(drv[1].id)) { d.schCamp = c1; d.baseRoute = b1; } return d; }; })(driverById_);
  fkWeekDrivers_ = function (a) { var o = {}; if (a === todayText_()) o['시험캠프1|701A'] = [{ id: String(drv[0].id), name: drv[0].name }]; return o; }; // 그날만 탄 기사
  appSetPut_('fbDrvOn', 'ON'); appSetPut_('fbpDrvOn', 'ON'); appSetPut_('fbpScope', 'camp');
  var D = todayText_();
  var row = function (camp, route, n, m, d, th) { return { date: D, shift: '야간', camp: camp, route: route, n: n, mh: '', dh: '', m: m == null ? null : { data: J[m], thumb: th ? J[m] : '' }, d: d == null ? null : { data: J[d] } }; };
  var s1 = adm_fbpSave('x', { up: 'up0001', file: '프레시백 비정상 사진_시험.pdf', rows: [row('시험캠프1', '701A', 1, 0, 1, true), row('시험캠프1 캠프', '701a', 2, 0, 1), row('시험캠프2', '801B', 1, 2, 3)], last: true, total: 3 });
  out.save = [s1.ok, s1.added, s1.same, s1.files, s1.msg || ''];
  var Y = ymd_(addDays_(new Date(), -1)); var sY = adm_fbpSave('x', { up: 'up0001', file: '프레시백 비정상 사진_시험.pdf', rows: [{ date: Y, shift: '야간', camp: '시험캠프1', route: '701A', n: 1, m: { data: J[2] }, d: { data: J[3] } }] }); out.sY = [sY.ok, sY.added];
  var s2 = adm_fbpSave('x', { up: 'up0001', file: '프레시백 비정상 사진_시험.pdf', rows: [row('시험캠프1', '701A', 1, 0, 1)] }); out.again = [s2.ok, s2.added, s2.same, s2.files];
  var hs = fbpAll_().map(function (o) { return o.mh; }); var hv = adm_fbpHave('x', hs.concat(['zzzzzzzzzzzzzzzzzzzzzz'])); out.have = [hv.ok, hv.have.length];
  var s3 = adm_fbpSave('x', { up: 'up0001', file: 'x.pdf', rows: [{ date: D, camp: '시험캠프1', route: '702A', n: 1, mh: 'AAAAAAAAAAAAAAAAAAAAAA', dh: 'BBBBBBBBBBBBBBBBBBBBBB' }] }); out.noImg = [s3.ok];
  var s4 = adm_fbpSave('x', { up: 'up0001', file: 'x.pdf', rows: [{ date: D, camp: '시험캠프1', route: '702A', n: 1, m: { data: Utilities.base64Encode(Utilities.newBlob('<html>').getBytes()) }, d: { data: J[0] } }] }); out.badImg = [s4.ok];
  var L = adm_fbpList('x'); out.alist = [L.ok, L.files.length, L.routes.length, L.rows.length, L.set.scope];
  // 기사 0 (시험캠프1 · 701A 탄 기사)
  var r0 = api_fbpRoutes('x'); out.r0 = [r0.ok, r0.on, r0.routes.map(function (x) { return x.camp + ' ' + x.code + ' ' + x.n + (x.mine ? ' 내' : ''); }).join(','), r0.scope];
  var l0 = api_fbpList('x', '시험캠프1', '701A'); out.l0 = [l0.ok, l0.rows.length, l0.rows[0].can, 'drivers' in l0.rows[0], l0.mine];
  var key = l0.rows.filter(function (x) { return x.date === D; })[0].key, kY = l0.rows.filter(function (x) { return x.date === Y; })[0];
  out.oneDay = [kY.can, api_fbpClaim('x', kY.key, '다른 날 건도 소명해 봅니다', []).ok];
  appSetPut_('fbpScope', 'mine'); rpfBump_(); out.oneDayMine = [api_fbpList('x', '시험캠프1', '701A').rows.map(function (x) { return x.date === D ? 'D' : 'Y'; }).join(','), api_fbpPhoto('x', kY.key, 'm', true).ok]; appSetPut_('fbpScope', 'camp'); rpfBump_();
  var p0 = api_fbpPhoto('x', key, 'm', true), p1 = api_fbpPhoto('x', key, 'd', false); out.ph = [p0.ok, p0.mime, p1.ok, p0.data === J[0], p1.data === J[1]];
  // 기사 1 (시험캠프2) — 캠프 범위면 801B 만 · 701A 사진은 못 봄
  who = drv[1].id;
  var r1 = api_fbpRoutes('x'); out.r1 = r1.routes.map(function (x) { return x.camp + ' ' + x.code; }).join(',');
  out.p1x = [api_fbpPhoto('x', key, 'm', true).ok];
  var k801 = api_fbpList('x', '시험캠프2', '801B').rows[0].key;
  out.c1x = [api_fbpClaim('x', k801, '저는 그날 그 노선을 안 탔어요', []).ok];
  appSetPut_('fbpScope', 'mine'); rpfBump_();
  out.r1mine = [api_fbpRoutes('x').routes.length];
  appSetPut_('fbpScope', 'camp'); rpfBump_();
  // 소명 (기사 0)
  who = drv[0].id;
  out.cShort = [api_fbpClaim('x', key, '짧음', []).ok];
  var png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var c1 = api_fbpClaim('x', key, '문 앞에 프레시백을 두셨는데 비 때문에 계단에서 찍었습니다', [{ data: png, mime: 'image/png' }]); out.claim = [c1.ok, c1.claim && c1.claim.status, out.admPush];
  out.cTwice = [api_fbpClaim('x', key, '한 번 더 보내 봅니다 다섯글자', []).ok];
  who = drv[1].id; c1 = '시험캠프1'; b1 = '701A'; var dupc = api_fbpClaim('x', key, '저도 이 건을 소명합니다', []); out.dup = [dupc.ok, /다른 기사/.test(dupc.msg || '')]; who = drv[0].id; c1 = '시험캠프2'; b1 = '';
  var dl = adm_docList('x'), it = dl.items.filter(function (x) { return x.typeId === 'fbp'; })[0];
  out.doc = [!!it, it && it.status, it && it.n, it && it.fbp, it && /701A 미회수/.test(it.reason), it && it.note.length > 5, it && it.type];
  var f0 = adm_docFile('x', it.id, 0), f1 = adm_docFile('x', it.id, 1), f2 = adm_docFile('x', it.id, 2);
  out.dfile = [f0.ok, f0.label, f1.label, f2.ok, f2.mime, f2.label, f2.n, f2.i];
  out.mineDoc = [api_docMine('x').done.filter(function (x) { return x.typeId === 'fbp'; }).length];
  alerts = [];
  out.reNo = [adm_docCheck('x', it.id, false, '', 0).ok];
  var rj = adm_docCheck('x', it.id, false, '사진 속 장소가 배송완료 사진과 다릅니다', 0); out.rej = [rj.ok, rj.item.status, alerts.length, alerts[0] && alerts[0].jobId.indexOf('FBP-') === 0, alerts[0] && /인정되지/.test(alerts[0].title)];
  out.remind = [adm_docRemind('x', it.id).ok];
  var l1 = api_fbpList('x', '시험캠프1', '701A'); var cl = l1.rows.filter(function (x) { return x.key === key; })[0].claim; out.seeRej = [cl.status, cl.reMsg];
  var c2 = api_fbpClaim('x', key, '다시 보냅니다: 그 집 문 앞 사진입니다', []); out.claim2 = [c2.ok, docRows_().filter(function (o) { return o.typeId === 'fbp'; }).length, docById_(it.id).status, Number(docById_(it.id).ver)];
  alerts = [];
  var ok2 = adm_docCheck('x', it.id, true, '', Number(docById_(it.id).ver)); out.okd = [ok2.ok, ok2.item.status, alerts.length && /접수 되었습니다/.test(alerts[0].title)];
  out.cAfter = [api_fbpClaim('x', key, '인정된 뒤 또 보냅니다', []).ok];
  out.seeOk = [api_fbpList('x', '시험캠프1', '701A').rows.filter(function (x) { return x.key === key; })[0].claim.status];
  // 파일 지우기 → 기사에게 안 보임 · 소명 걸린 사진은 남음
  var del = adm_fbpDel('x', 'up0001'); out.del = [del.ok, del.n, api_fbpRoutes('x').routes.length, adm_fbpList('x').rows.length];
  var o801 = fbpAll_().filter(function (o) { return o.code === '801B'; })[0]; out.notYet = [DriveApp.getFileById(o801.m).isTrashed()];
  fbpAll_().forEach(function (o) { if (o.hide === 'Y') writeFields_(SH.RFBP, o._row, { hidAt: '2020-01-01 00:00:00' }); }); try { cache_().remove('fbpSweep'); } catch (e) {} fbpSweep_(); try { cache_().remove('fbpSweep'); } catch (e) {} fbpSweep_(); /* (S812-5) 떼고 → 다음 정리에 지움 */
  var cr = fbpAll_().filter(function (o) { return o.key === key; })[0];
  out.keepClaimed = [DriveApp.getFileById(cr.m).isTrashed(), adm_docFile('x', it.id, 0).ok];
  out.trashed = [DriveApp.getFileById(o801.m).isTrashed(), fbpAll_().filter(function (o) { return o.code === '801B'; })[0].m];
  // 다시 올리면 새 사진으로 다시 보임
  var s5 = adm_fbpSave('x', { up: 'up0002', file: '프레시백 비정상 사진_시험.pdf', rows: [row('시험캠프2', '801B', 1, 2, 3)] }); var o2 = fbpAll_().filter(function (o) { return o.code === '801B'; })[0];
  out.reup = [s5.ok, s5.added, o2.hide, DriveApp.getFileById(o2.m).isTrashed()];
  appSetPut_('fbDrvOn', 'OFF'); out.off = [api_fbpRoutes('x').on]; appSetPut_('fbDrvOn', 'ON');
} catch (e) { out.err = String(e && e.stack || e); }
JSON.stringify(out);`);
  const j = JSON.stringify;
  if (a.err) console.log('ERR', a.err);
  ok(a.nd === 2, '0 시험 기사 2명');
  ok(j(a.sY) === j([true, 1]), '1b 다른 날 701A (그날 기사 없음) ' + j(a.sY));
  ok(j(a.save) === j([true, 3, 0, 4, '']), '1 3줄 저장 · 같은 사진은 파일 한 번 (4장) ' + j(a.save));
  ok(j(a.again) === j([true, 0, 1, 0]), '2 같은 줄 다시 올리면 그대로 ' + j(a.again));
  ok(j(a.have) === j([true, 2]), '3 이미 있는 사진값만 알려 줌 ' + j(a.have));
  ok(j(a.noImg) === j([false]) && j(a.badImg) === j([false]), '4 사진 없이 · 사진이 아니면 저장 안 함');
  ok(j(a.alist) === j([true, 1, 2, 4, 'camp']), '5 관리자 목록 ' + j(a.alist));
  ok(a.r0 && a.r0[0] && a.r0[1] && a.r0[2] === '시험캠프1 701A 3 내' && a.r0[3] === 'camp', '6 기사(시험캠프1): 소속 캠프 노선만 · 내 노선 표시 ' + j(a.r0));
  ok(j(a.l0) === j([true, 3, true, false, true]), '7 노선 사진 줄 · 기사ID 는 안 보냄 ' + j(a.l0));
  ok(j(a.oneDay) === j([false, false]), '7b 하루만 탄 기사: 다른 날 건은 소명 못 함 ' + j(a.oneDay));
  ok(j(a.oneDayMine) === j(['D,D', false]), '7c 「내 노선만」이면 탄 날 사진만 보임 ' + j(a.oneDayMine));
  ok(j(a.ph) === j([true, 'image/jpeg', true, true, true]), '8 사진 보기 (작은 · 큰) ' + j(a.ph));
  ok(a.r1 === '시험캠프2 801B', '9 다른 캠프 기사는 자기 캠프만 ' + j(a.r1));
  ok(j(a.p1x) === j([false]), '10 다른 캠프 사진은 못 엶');
  ok(j(a.c1x) === j([false]), '11 그날 안 탄 노선은 소명 못 함');
  ok(j(a.r1mine) === j([0]), '12 「내 노선만」 설정이면 안 탄 캠프 노선은 안 보임');
  ok(j(a.cShort) === j([false]), '13 소명 내용이 짧으면 안 됨');
  ok(j(a.claim) === j([true, '확인 중', 1]), '14 소명 → 확인 중 · 관리자 앱 알림 ' + j(a.claim));
  ok(j(a.cTwice) === j([false]), '15 확인 중에는 또 못 냄');
  ok(j(a.dup) === j([false, true]), '15b 같은 건을 다른 기사가 또 소명 못 함 ' + j(a.dup));
  ok(j(a.doc) === j([true, '제출됨', 3, 1, true, true, '프레시백 소명']), '16 자료 제출 목록에 (쿠팡 2장 + 기사 1장) ' + j(a.doc));
  ok(j(a.dfile) === j([true, '쿠팡 미회수 사진', '쿠팡 배송완료 사진', true, 'image/png', '기사가 올린 사진 1', 3, 2]), '17 보기 창: 쿠팡 사진 2장 + 기사 사진 ' + j(a.dfile));
  ok(j(a.mineDoc) === j([0]), '18 기사 자료 제출 목록에는 안 나옴');
  ok(j(a.reNo) === j([false]), '19 불인정은 이유가 있어야 함');
  ok(j(a.rej) === j([true, '다시 요청', 1, true, true]), '20 불인정 → 기사 알림 ' + j(a.rej));
  ok(j(a.remind) === j([false]), '21 소명은 다시 알림 없음');
  ok(a.seeRej && a.seeRej[0] === '불인정' && /장소/.test(a.seeRej[1]), '22 기사 화면에 불인정 · 이유 ' + j(a.seeRej));
  ok(j(a.claim2) === j([true, 1, '제출됨', 1]), '23 다시 소명하면 같은 줄로 ' + j(a.claim2));
  ok(j(a.okd) === j([true, '확인 완료', true]), '24 인정 → 알림 ' + j(a.okd));
  ok(j(a.cAfter) === j([false]) && j(a.seeOk) === j(['인정']), '25 인정 뒤에는 못 냄 · 기사 화면 「인정」 ' + j(a.seeOk));
  ok(j(a.del) === j([true, 4, 0, 0]), '26 업로드 지우기 → 기사 · 관리자 목록에서 빠짐 ' + j(a.del));
  ok(j(a.notYet) === j([false]), '26b 지운 자리에서 바로 사진 파일을 지우지 않음 (나중 정리)');
  ok(j(a.keepClaimed) === j([false, true]), '27 소명 걸린 사진은 남음 ' + j(a.keepClaimed));
  ok(j(a.trashed) === j([true, '']), '28 30분 뒤 정리: 다른 사진은 지움 ' + j(a.trashed));
  ok(j(a.reup) === j([true, 1, '', false]), '29 지운 파일을 다시 올리면 새 사진으로 ' + j(a.reup));
  ok(j(a.off) === j([false]), '30 가중요인 카드를 끄면 사진도 안 보임');
})();
