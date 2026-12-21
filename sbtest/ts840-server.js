// S840 프레시백 소명: 기사는 글만 (사진 · 사유 단추 없음) · 쿠팡 서베이 「소명 내용」 = 한 줄만 · 주야는 늘 WAVE 1 · 기사 알림 「프레시백 소명 접수 되었습니다.」
//  ts809-server.js → ts809-2-server.js 를 먼저 (같은 서버에서) 돌린 뒤 실행 — 서베이 폼 · 인정된 소명 1건이 있어야 함
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const ev = async (src) => { const t = await (await fetch('http://127.0.0.1:8765/__eval', { method: 'POST', body: src })).text(); let d = JSON.parse(t); if (typeof d === 'string') d = JSON.parse(d); return d; };
const J = JSON.parse(/const J = (\[[^\n]*\]);/.exec(fs.readFileSync(path.join(__dirname, 'ts809-server.js'), 'utf8'))[1]);
(async () => {
  const a = await ev(`var out = {}, alerts = [], J = ${JSON.stringify(J)};
try {
  var drv = readAll_(SH.DRIVERS).filter(function (d) { return d.id && d.name && d.status === ST.ACTIVE && !isStaff_(d); }).slice(0, 2);
  var AD = readAll_(SH.ADMINS).filter(function (x) { return x.id && x.status === AST.ACTIVE; });
  requireAdmin_ = function () { return { name: '시험관리', id: String(AD[0].id), loginId: 'adm1' }; };
  docCanView_ = function () { return true; };
  pmUser_ = function () { return { id: String(drv[0].id) }; };
  pmAlertAdd_ = function (L) { alerts = alerts.concat(L); }; pmPushLater_ = function () {}; admPushDoc_ = function () {};
  driverById_ = (function (f) { return function (id) { var d = f(id); if (d && String(d.id) === String(drv[0].id)) { d.schCamp = '시험캠프1'; d.baseRoute = ''; } return d; }; })(driverById_);
  fkWeekDrivers_ = function (a) { var o = {}; if (a === todayText_()) o['시험캠프1|703A'] = [{ id: String(drv[0].id), name: drv[0].name }]; return o; };
  appSetPut_('fbDrvOn', 'ON'); appSetPut_('fbpDrvOn', 'ON'); appSetPut_('fbpScope', 'camp'); rpfBump_();
  var D = todayText_();
  var row = function (n, m, d) { return { date: D, shift: '야간', camp: '시험캠프1', route: '703A', n: n, mh: '', dh: '', m: { data: J[m] }, d: { data: J[d] } }; };
  var s = adm_fbpSave('x', { up: 'up0840', file: '프레시백 비정상 사진_시험840.pdf', rows: [row(1, 0, 2), row(2, 1, 3), row(3, 3, 0)], last: true, total: 3 }); out.save = [s.ok, s.added];
  var l = api_fbpList('x', '시험캠프1', '703A'); out.why = ['why' in l];
  var K = l.rows.map(function (x) { return x.key; });
  // 1) 기사는 글로 적음 (5자 이상) · 사진 없이
  out.bad = [api_fbpClaim('x', K[0], '', []).ok, api_fbpClaim('x', K[0], '짧음', []).ok];
  var c1 = api_fbpClaim('x', K[0], '그날 문 앞에서 프레시백을 회수했습니다. 확인 부탁드립니다.', []), c2 = api_fbpClaim('x', K[1], '문 앞 사진을 다시 찍어 두었습니다', []);
  var docs = function (k) { return docRows_().filter(function (o) { return o.typeId === 'fbp' && o.fbpKey === k; })[0]; };
  out.claim = [c1.ok, c2.ok, docs(K[0]).svNote, docs(K[0]).note, docFiles_(docs(K[0])).length];
  var li = adm_docList('x').items.filter(function (x) { return x.id === docs(K[0]).id; })[0]; out.list = [li && li.svNote, li && li.n];
  // 3) 사무실이 받아 줌 → 기사 알림 글
  alerts = []; var d1 = docs(K[0]), d2 = docs(K[1]);
  var o1 = adm_docCheck('x', d1.id, true, '', Number(d1.ver)), o2 = adm_docCheck('x', d2.id, true, '', Number(d2.ver));
  out.alert = [o1.ok, o2.ok, alerts.length, alerts[0] && alerts[0].title];
  // 4) 서베이 주소: 소명 내용 = 한 줄 · 주야 = WAVE 1 (야간 건이어도)
  var P = function (u) { var p = {}; u.split('?')[1].split('&').forEach(function (kv) { var x = kv.split('='); p[x[0]] = decodeURIComponent(x[1] || ''); }); return p; };
  var v0 = adm_fbpSurvey('x', d1.id); out.sv0 = [v0.ok, P(v0.url)['entry.782545880']]; // 예전 관리자 화면 + 저장된 한 줄 없음 → 기사 글 첫 문장만
  var v1 = adm_fbpSurvey('x', d1.id, '프레시백 회수 완료'), p1 = P(v1.url); out.sv1 = [v1.ok, p1['entry.782545880'], p1['entry.1535116500'], fbpDocRow_(docs(K[0])).shift];
  var e2 = adm_fbpSurvey('x', d2.id, '   '); out.empty = [e2.ok, /한 줄/.test(e2.msg || '')];
  var v2 = adm_fbpSurvey('x', d2.id, '  사진 속   장소가 해당 배송지와 다름  '), p2 = P(v2.url); out.sv2 = [v2.ok, p2['entry.782545880'], docs(K[1]).svNote, v2.svNote, p2['entry.782545880'].indexOf('다시 찍어') < 0];
  var v3 = adm_fbpSurvey('x', d2.id); out.sv3 = [v3.ok, P(v3.url)['entry.782545880']]; // 예전 관리자 화면 (한 줄 없이) → 저장된 한 줄
  adm_fbpSurvey('x', d1.id, '사무실이 고친 한 줄'); out.keep = docs(K[0]).note; // 사무실이 한 줄을 고쳐도 기사 글은 그대로
  var st = adm_fbpSurvey('x', d1.id, '프레시백 회수 완료', '프레시백 회수 완료'), nw = adm_fbpSurvey('x', d1.id, '새로 고친 줄', '프레시백 회수 완료'); out.stale = [st.svNote, nw.svNote]; // 옛 화면 값 그대로 = 덮어쓰지 않음 · 일부러 고친 것 = 저장
  var d3 = docs(K[2]) || (api_fbpClaim('x', K[2], '세 번째 건 소명입니다. 확인 부탁드립니다', []), docs(K[2])); adm_docCheck('x', d3.id, true, '', Number(d3.ver));
  var fa = adm_fbpSurvey('x', d3.id, 'A 관리자가 고친 줄', '세 번째 건 소명입니다'), fb = adm_fbpSurvey('x', d3.id, '세 번째 건 소명입니다', '세 번째 건 소명입니다'); out.first = [fa.svNote, fb.svNote, docs(K[2]).svNote]; // 저장값이 비어 있을 때 둘이 같이 연 경우
  var long = adm_fbpSurvey('x', d2.id, new Array(40).join('가나다라마')); out.long = [long.ok, docs(K[1]).svNote.length];
  out.rd = FS_READ_FNS.indexOf('adm_fbpSurvey') < 0;
} catch (e) { out.err = String(e.stack || e).slice(0, 700); }
JSON.stringify(out);`);
  if (a.err) { console.log('ERR', a.err); process.exitCode = 1; return; }
  ok(a.save[0] && a.save[1] === 3 && a.why[0] === false, '1 사유 단추 목록은 보내지 않음');
  ok(a.bad[0] === false && a.bad[1] === false, '2 글이 없거나 5자 미만이면 막음');
  ok(a.claim[0] && a.claim[1] && a.claim[4] === 0, '3 사진 없이 글만으로 접수');
  ok(a.claim[2] === '' && /^그날 문 앞에서/.test(a.claim[3]) && a.list[0] === '' && a.list[1] === 2, '4 서베이 한 줄은 처음엔 빈칸 · 쿠팡 사진 2장은 저절로 붙음 ' + JSON.stringify([a.claim, a.list]));
  ok(a.alert[0] && a.alert[1] && a.alert[2] === 2 && a.alert[3] === '프레시백 소명 접수 되었습니다.', '5 기사 알림 글 ' + JSON.stringify(a.alert));
  ok(a.sv1[0] && a.sv1[1] === '프레시백 회수 완료' && a.sv1[2] === 'WAVE 1' && a.sv1[3] === '야간', '6 서베이: 소명 내용 = 한 줄 · 야간 건도 WAVE 1 ' + JSON.stringify(a.sv1));
  ok(a.sv0[0] && a.sv0[1] === '그날 문 앞에서 프레시백을 회수했습니다', '6-2 예전 관리자 화면: 기사 글 첫 문장만 ' + JSON.stringify(a.sv0));
  ok(a.empty[0] === false && a.empty[1], '7 한 줄이 비면 서베이를 안 엶');
  ok(a.sv2[0] && a.sv2[1] === '사진 속 장소가 해당 배송지와 다름' && a.sv2[2] === a.sv2[1] && a.sv2[3] === a.sv2[1] && a.sv2[4] && /^그날 문 앞에서/.test(a.keep), '8 사무실이 적은 한 줄이 들어가고 저장됨 · 기사 글 전체는 안 들어감 ' + JSON.stringify(a.sv2));
  ok(a.sv3[0] && a.sv3[1] === '사진 속 장소가 해당 배송지와 다름', '9 예전 관리자 화면도 저장된 한 줄');
  ok(a.stale[0] === '사무실이 고친 한 줄' && a.stale[1] === '새로 고친 줄', '9-2 (Codex) 다른 관리자가 고친 한 줄을 옛 화면 값으로 덮어쓰지 않음 ' + JSON.stringify(a.stale));
  ok(a.first[0] === 'A 관리자가 고친 줄' && a.first[1] === a.first[0] && a.first[2] === a.first[0], '9-3 (Codex) 처음 저장 때도 기본값(기사 글 첫 문장) 그대로 누른 쪽이 덮어쓰지 않음 ' + JSON.stringify(a.first));
  ok(a.long[0] && a.long[1] === 100, '10 한 줄은 100자까지');
  ok(a.rd, '11 서베이 열기는 저장하는 함수 (읽기 전용 목록에서 뺌)');
})();
