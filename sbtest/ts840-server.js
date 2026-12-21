// S840 프레시백 소명: 사유 단추(핵심 문구) · 쿠팡 서베이 「소명 내용」 = 한 줄만 · 주야는 늘 WAVE 1 · 기사 알림 「프레시백 소명 접수 되었습니다.」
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
  var l = api_fbpList('x', '시험캠프1', '703A'); out.why = [l.ok, (l.why || []).length, (l.why || [])[4]];
  var K = l.rows.map(function (x) { return x.key; });
  // 1) 사유 검사
  out.bad = [api_fbpClaim('x', K[0], '', [], '아무 말').ok, api_fbpClaim('x', K[0], '', [], '기타').ok, api_fbpClaim('x', K[0], '', []).ok];
  // 2) 사유만 고르고 글 없이 · 기타 + 글 · 예전 화면 (사유 없음 + 글)
  var c1 = api_fbpClaim('x', K[0], '', [], l.why[3]), c2 = api_fbpClaim('x', K[1], '문 앞 사진을 다시 찍어 두었습니다', [], '기타'), c3 = api_fbpClaim('x', K[2], '예전 화면에서 보낸 소명입니다', []);
  var docs = function (k) { return docRows_().filter(function (o) { return o.typeId === 'fbp' && o.fbpKey === k; })[0]; };
  out.dbg = [c1.msg, c2.msg, c3.msg, K.length, s.msg]; if (!(c1.ok && c2.ok && c3.ok)) throw new Error(JSON.stringify(out.dbg));
  out.claim = [c1.ok, c2.ok, c3.ok, docs(K[0]).svNote, docs(K[0]).note, docs(K[1]).svNote, docs(K[2]).svNote];
  var li = adm_docList('x').items.filter(function (x) { return x.id === docs(K[0]).id; })[0]; out.list = [li && li.svNote];
  // 3) 사무실이 받아 줌 → 기사 알림 글
  alerts = []; var d1 = docs(K[0]), d2 = docs(K[1]);
  var o1 = adm_docCheck('x', d1.id, true, '', Number(d1.ver)), o2 = adm_docCheck('x', d2.id, true, '', Number(d2.ver));
  out.alert = [o1.ok, o2.ok, alerts.length, alerts[0] && alerts[0].title];
  // 4) 서베이 주소: 소명 내용 = 한 줄 · 주야 = WAVE 1 (야간 건이어도)
  var P = function (u) { var p = {}; u.split('?')[1].split('&').forEach(function (kv) { var x = kv.split('='); p[x[0]] = decodeURIComponent(x[1] || ''); }); return p; };
  var v1 = adm_fbpSurvey('x', d1.id, d1.svNote), p1 = P(v1.url); out.sv1 = [v1.ok, p1['entry.782545880'], p1['entry.1535116500'], fbpDocRow_(docs(K[0])).shift];
  var e2 = adm_fbpSurvey('x', d2.id, '   '); out.empty = [e2.ok, /한 줄/.test(e2.msg || '')];
  var v2 = adm_fbpSurvey('x', d2.id, '  사진 속   장소가 해당 배송지와 다름  '), p2 = P(v2.url); out.sv2 = [v2.ok, p2['entry.782545880'], docs(K[1]).svNote, v2.svNote, p2['entry.782545880'].indexOf('다시 찍어') < 0];
  var v3 = adm_fbpSurvey('x', d2.id); out.sv3 = [v3.ok, P(v3.url)['entry.782545880']]; // 예전 관리자 화면 (한 줄 없이) → 저장된 한 줄
  var long = adm_fbpSurvey('x', d2.id, new Array(40).join('가나다라마')); out.long = [long.ok, docs(K[1]).svNote.length];
  out.rd = FS_READ_FNS.indexOf('adm_fbpSurvey') < 0;
} catch (e) { out.err = String(e.stack || e).slice(0, 700); }
JSON.stringify(out);`);
  if (a.err) { console.log('ERR', a.err); process.exitCode = 1; return; }
  ok(a.save[0] && a.save[1] === 3 && a.why[0] && a.why[1] === 5 && a.why[2] === '기타', '1 사진 목록에 사유 5개 (끝 = 기타) ' + JSON.stringify(a.why));
  ok(a.bad[0] === false && a.bad[1] === false && a.bad[2] === false, '2 모르는 사유 · 기타인데 글 없음 · 사유도 글도 없음 = 막음 ' + JSON.stringify(a.bad));
  ok(a.claim[0] && a.claim[1] && a.claim[2], '3 사유만 · 기타 + 글 · 예전 화면(글만) 모두 접수');
  ok(a.claim[3] === '프레시백 회수 완료' && a.claim[4] === '' && a.claim[5] === '' && a.claim[6] === '' && a.list[0] === '프레시백 회수 완료', '4 고른 사유가 서베이 한 줄로 저장 (기타 · 예전 화면은 빈칸) ' + JSON.stringify(a.claim));
  ok(a.alert[0] && a.alert[1] && a.alert[2] === 2 && a.alert[3] === '프레시백 소명 접수 되었습니다.', '5 기사 알림 글 ' + JSON.stringify(a.alert));
  ok(a.sv1[0] && a.sv1[1] === '프레시백 회수 완료' && a.sv1[2] === 'WAVE 1' && a.sv1[3] === '야간', '6 서베이: 소명 내용 = 한 줄 · 야간 건도 WAVE 1 ' + JSON.stringify(a.sv1));
  ok(a.empty[0] === false && a.empty[1], '7 한 줄이 비면 서베이를 안 엶');
  ok(a.sv2[0] && a.sv2[1] === '사진 속 장소가 해당 배송지와 다름' && a.sv2[2] === a.sv2[1] && a.sv2[3] === a.sv2[1] && a.sv2[4], '8 사무실이 적은 한 줄이 들어가고 저장됨 · 기사 글 전체는 안 들어감 ' + JSON.stringify(a.sv2));
  ok(a.sv3[0] && a.sv3[1] === '사진 속 장소가 해당 배송지와 다름', '9 예전 관리자 화면도 저장된 한 줄');
  ok(a.long[0] && a.long[1] === 100, '10 한 줄은 100자까지');
  ok(a.rd, '11 서베이 열기는 저장하는 함수 (읽기 전용 목록에서 뺌)');
})();
