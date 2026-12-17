// (S779) 어드민 업로드 미입차: 이관 예약으로 옮겨 올 노선(116C → 203C, 적용일 12/24)이 적용일 전에 '담당 없음' 미입차로 잡히던 것
//  + 취소한 이관 때문에 정지된 노선(723→209 취소 뒤 다시 예약)을 다시 예약하거나 적용일이 되면 '사용'으로
//  사용: node sbtest/ts779.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const at = (kst) => KDate.__setClock(() => Date.parse(kst + '+09:00'));
at('2026-12-17T09:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const ok = (c, m) => { if (c) console.log('OK   ' + m); else { bad++; console.log('FAIL ' + m); } };
call('adm_campSave', [tok, { name: '안양1캠프', rot: 'D1,D2,F3' }]);
const C = {}; call('adm_routeAll', [tok]).camps.forEach((c) => { C[c.name] = c.id; });
const cid = C['안양1캠프'];
['116C', '723ABCD', '900C', '203A'].forEach((code) => call('adm_routeSave', [tok, { campId: cid, code }]));
call('adm_createDriver', [tok, { name: '김가', loginId: 'kga01', driverType: '고정', phone: '010-2000-3001', schCampId: cid, baseRoute: '723D,116C' }]);
call('adm_createDriver', [tok, { name: '이나', loginId: 'ina01', driverType: '고정', phone: '010-2000-3002', schCampId: cid, baseRoute: '723ABC' }]);
const DR = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { DR[d.name] = d.id; });
const days = []; for (let i = 13; i <= 31; i++) days.push('2026-12-' + String(i).padStart(2, '0'));
call('adm_schSave', [tok, [].concat(...['김가', '이나'].map((n) => days.map((x) => ({ row: DR[n], date: x, value: '출근', old: '' }))))]);
const D0 = '2026-12-24';
// 723 → 209 예약 · 취소 · 다시 예약 (실제 12/16 과 같은 순서)
const m1 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: D0 }, false]);
ok(m1.ok, '이관 723→209 예약 ' + (m1.msg || ''));
call('adm_rcCancel', [tok, m1.moveId]);
const st = (num) => call('adm_routeAll', [tok]).routes.filter((r) => r.campId === cid && String(r.code).indexOf(num) === 0).map((r) => r.code + ':' + r.status).join(',');
ok(/정지/.test(st('209')), '취소하면 209 노선 정지 (' + st('209') + ')');
const m2 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: D0 }, false]);
ok(m2.ok, '다시 예약 ' + (m2.msg || ''));
ok(!/정지/.test(st('209')) && /사용/.test(st('209')), '다시 예약하면 209 노선이 다시 사용 (' + st('209') + ')');
call('adm_rcCancel', [tok, m2.moveId]);
ok(/정지/.test(st('209')), '다시 예약을 또 취소하면 209 다시 정지 (' + st('209') + ')');
const m2b = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: '2026-12-23' }, false]);
ok(m2b.ok && /사용/.test(st('209')), '다른 적용일로 다시 예약 → 사용 (' + st('209') + ')');
call('adm_rcCancel', [tok, m2b.moveId]);
ok(/정지/.test(st('209')), '그 예약을 취소해도 다시 정지 (' + st('209') + ')');
const m2c = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: D0 }, false]);
ok(m2c.ok && /사용/.test(st('209')), '최종 다시 예약 (' + st('209') + ')');
const m3 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '116', toCampId: cid, toNum: '203', date: D0 }, false]);
ok(m3.ok, '이관 116→203 예약 ' + (m3.msg || ''));
ok(/203C:사용/.test(st('203')), '203C 노선 새로 생김 (사용) (' + st('203') + ')');
// 업로드 표 (오늘 12/17 09시 → PDD 12/18 부터)
const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']);
ok(up.ok, '업로드 표 ' + (up.msg || ''));
const mi = (up.missing || []);
const pre = mi.filter((r) => r[0] < D0), mi203 = pre.filter((r) => /203C/.test(r[7] || '')), mi209 = pre.filter((r) => /209/.test(r[7] || ''));
console.log('  미입차 줄:', mi.map((r) => r[0] + ' ' + r[7] + ' ' + r[8]).join(' | '));
ok(mi203.length === 0, '1 적용일 전(12/18~12/23) 203C 가 담당 없음 미입차로 잡히지 않음 (' + mi203.length + '줄)');
ok(mi209.length === 0, '2 209 도 마찬가지 (' + mi209.length + '줄)');
ok(pre.filter((r) => /203A/.test(r[7] || '')).length > 0, '2b 같은 번호에 원래 있던 203A(담당 없음)는 적용일 전에도 미입차 그대로');
const mi900 = mi.filter((r) => /900C/.test(r[7] || ''));
ok(mi900.length > 0 && mi900.every((r) => /담당 없음/.test(r[8] || '')), '3 진짜 담당 없는 900C 는 그대로 미입차 · 담당 없음 (' + mi900.length + '줄)');
ok(!mi.some((r) => /116C|723/.test(r[7] || '')), '4 옛 노선 116C · 723 은 적용일 뒤에도 미입차 아님');
// 적용일 전에 209 가 (예전 코드로 다시 예약해) 정지로 남아 있던 운영 데이터처럼 만들어 둠 → 적용일에 되살아나야 함
ev("readAll_(SH.ROUTES).forEach(function (r) { if (splitCode_(r.code).g1 === '209') writeFields_(SH.ROUTES, r._row, { status: RST.OFF, memo: r.memo + ' / 이관 취소로 정지 (2026-12-16)' }); }); bumpMaster_(); 1");
// 적용일: 116C·723 정지, 203C·209 사용, 기사 노선 바뀜
at('2026-12-24T09:00:00');
ev('rcApplyDue_(); 1');
ok(/정지/.test(st('116')) && /정지/.test(st('723')), '5 적용일: 옛 노선 정지 (' + st('116') + ' / ' + st('723') + ')');
ok(/203C:사용/.test(st('203')) && !/정지/.test(st('209')), '6 적용일: 203C · 209 사용 (' + st('203') + ' / ' + st('209') + ')');
ok(!/209ABCD:정지/.test(st('209')), '7 적용일에 정지(이관 취소) 노선을 다시 사용으로 (' + st('209') + ')');
// 옮겨 오는 글자가 없는 정지 줄은 되살리지 않음
ev("appendObj_(SH.ROUTES, routeRowObj_('" + cid + "', '안양1캠프', '209E', RST.OFF, '어딘가에서 이관 (2026-12-01) / 이관 취소로 정지 (2026-12-02)', nowText_())); bumpMaster_(); 1");
ev("rcApply_({ kind: RCK.MOVE, fromCampId: '" + cid + "', fromRoute: '723', toCampId: '" + cid + "', toCamp: '안양1캠프', toRoute: '209', date: '" + D0 + "' }, nowText_()); 1");
ok(/209E:정지/.test(st('209')), '7b 이번 이관 글자(ABCD)가 아닌 209E 는 그대로 정지 (' + st('209') + ')');
// 손으로 정지한 노선은 되살리지 않음
ev("readAll_(SH.ROUTES).forEach(function (r) { if (splitCode_(r.code).g1 === '209') writeFields_(SH.ROUTES, r._row, { status: RST.OFF, memo: r.memo + ' / 손으로 정지' }); }); bumpMaster_(); 1");
ev("rcApply_({ kind: RCK.MOVE, fromCampId: '" + cid + "', fromRoute: '723', toCampId: '" + cid + "', toCamp: '안양1캠프', toRoute: '209', date: '" + D0 + "' }, nowText_()); 1");
ok(/209ABCD:정지/.test(st('209')), '8 마지막 정지 까닭이 이관 취소가 아니면 그대로 정지 (' + st('209') + ')');
ev("appendObj_(SH.ROUTES, routeRowObj_('" + cid + "', '안양1캠프', '301AB', RST.OFF, 'x에서 이관 (2026-12-01) / 이관 취소로 정지 (2026-12-02)', nowText_())); bumpMaster_(); 1");
ok(ev("rcRouteRevive_('" + cid + "', '301', ['A'], 'y', nowText_()).length") === 0 && /301AB:정지/.test(st('301')), '9 묶음 줄 301AB 에 A 만 오면 되살리지 않음 (' + st('301') + ')');
ok(ev("rcRouteRevive_('" + cid + "', '301', ['A','B'], 'y', nowText_()).length") === 2, '10 글자가 다 오면 되살림');
console.log(bad ? 'FAIL ' + bad : '모두 통과');
process.exit(bad ? 1 : 0);
