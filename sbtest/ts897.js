// (S897) 노선 번호가 바뀔 때(이관 예약 · 적용) 옛 번호로 묶어 둔 자료가 새 번호에서 그대로 보이는지
//  - 참고 사진의 노선 표시 · 기사 글 · 노선 전용 입차지 · 배송가이드(지도): 읽을 때 라우트 계보로 이어 줌 (자료는 그대로)
//  - 노선 기본 안내(기사 안내) · 노선 메모: 적용되는 날 새 노선 줄로
//  - 적용일 전: 옛 번호가 아직 쓰이는 동안은 옛 번호에 그대로 · 예약된 이관도 계보(soon)에는 들어감
//  사용: node sbtest/ts897.js <runner-allinone 폴더>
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
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
const at = (kst) => KDate.__setClock(() => Date.parse(kst + '+09:00'));
at('2026-12-22T09:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
let bad = 0; const ok = (c, m) => { if (c) console.log('OK   ' + m); else { bad++; console.log('FAIL ' + m); } };
call('adm_campSave', [tok, { name: '안양1캠프', rot: 'D1,D2,F3' }]);
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2,F3' }]);
const C = {}; call('adm_routeAll', [tok]).camps.forEach((c) => { C[c.name] = c.id; });
const cid = C['안양1캠프'], gid = C['군포1캠프'];
['723AB', '723CD', '116C', '110AB', '900C'].forEach((code) => call('adm_routeSave', [tok, { campId: cid, code }]));
const RT = () => call('adm_routeAll', [tok]).routes;
const rt = (camp, code) => RT().find((r) => r.campId === camp && r.code === code);
let r = rt(cid, '723AB'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '723AB 입차 21:30 · 4층', memo: '[원청단가 이력]\nA: 26년 1010 · 일평균 87개' }]);
r = rt(cid, '723CD'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '723CD 는 3번 도크', memo: 'C: 26년 850' }]);
r = rt(cid, '116C'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '116C 지하 상차' }]);
// 참고 사진 (시험판은 드라이브 올리기가 안 되어 줄만 넣음 · 노선 표시는 올인원이 저장하는 꼴 그대로: 글자별 코드)
const add = (camp, desc, route, ord) => ev("appendObj_(SH.CIMG, { id: 'I" + ord + "', campId: '" + camp + "', campName: '', file: 'https://x/" + ord + "', desc: '" + desc + "', order: " + ord + ", createdAt: nowText_(), updatedAt: nowText_(), route: '" + route + "' }); bumpMaster_(); 1");
add(cid, '캠프 입구', '', 1); add(cid, '723 지도', '723A,723B,723C,723D', 2); add(cid, '116 지도', '116C', 3); add(cid, '110 지도', '110A,110B', 4); add(cid, '900 지도', '900C', 5);
ev("ensureColumns_([SH.CADDR]); appendObj_(SH.CADDR, { id: 'AD1', campId: '" + cid + "', label: '공통 상차지', address: '안양 1', order: 1 }); appendObj_(SH.CADDR, { id: 'AD2', campId: '" + cid + "', label: '723 전용', address: '안양 4층', order: 2, route: '723ABCD' }); bumpMaster_(); 1");
call('adm_createDriver', [tok, { name: '이나', loginId: 'ina01', driverType: '고정', phone: '010-2000-3002', schCampId: cid, baseRoute: '723ABC' }]);
call('adm_createDriver', [tok, { name: '김가', loginId: 'kga01', driverType: '고정', phone: '010-2000-3001', schCampId: cid, baseRoute: '110AB' }]);
const DR = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { DR[d.name] = d.id; });
const TA = ev("createSession_('" + DR['이나'] + "', true).token");
ok(call('api_routeNoteSave', [TA, { campId: cid, route: '723A', text: '723A 아파트 공동현관 비번은 경비실' }]).ok, '기사 글 723A 저장');
ok(call('api_routeNoteSave', [TA, { campId: cid, route: '110A', text: '110A 골목 주차 주의' }]).ok, '기사 글 110A 저장');
ok(call('api_routeNoteSave', [TA, { campId: cid, route: '', text: '캠프 공통 글' }]).ok, '기사 글(캠프 공통) 저장');
ok(call('api_routeNoteSave', [TA, { campId: cid, route: '723', text: '번호만 적은 723 글' }]).ok, '기사 글(번호만 723) 저장');
const g1 = call('adm_gdSave', [tok, { name: '723B 배송 순서', rk: rt(cid, '723AB').id, zone: 'B', pub: true, lines: [[[37.39, 126.92], [37.4, 126.93]]], pins: [] }]);
ok(g1.ok, '배송가이드(723AB · B구역) 저장 ' + (g1.msg || ''));
const img = (ri, desc) => (ri.images.find((x) => x.desc === desc) || {}).route;
const note = (ri, t) => (ri.notes.find((x) => x.text.indexOf(t) === 0) || {}).route;

// ── 1. 예약 전 = 예전 그대로
let ri = call('api_routeInfo', [TA, cid]);
ok(ri.ok && img(ri, '723 지도') === '723A,723B,723C,723D' && img(ri, '캠프 입구') === '' && note(ri, '723A') === '723A' && ri.maps.length === 1 && ri.maps[0].units.join() === '723B', '1 예약 전: 사진 · 글 · 지도 모두 옛 번호 그대로');

// ── 2. 이관 예약 (12/24) — 같은 캠프 723 → 209, 116 → 203 · 다른 캠프 110 → 군포1 212
const D0 = '2026-12-24';
const m1 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: D0 }, false]);
const m2 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '116', toCampId: cid, toNum: '203', date: D0 }, false]);
const m3 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '110', toCampId: gid, toNum: '212', date: D0 }, false]);
ok(m1.ok && m2.ok && m3.ok, '2 이관 세 건 예약 ' + [m1.msg, m2.msg, m3.msg].filter(Boolean).join(' / '));
ok(J('rlnEdges_().length') === 0 && J('rlnEdgesSoon_().length') >= 6, '2-1 예약된 이관: 보통 계보에는 없고(적용일부터) · 미리 보는 계보(soon)에는 있음 (' + J('rlnEdgesSoon_().length') + '줄)');
// 피크 파일은 아직 옛 번호(723A)로 올라와 있음 → 적용일 뒤 날짜(12/25)의 새 번호(209A) 칸에도 그 물량이 보여야 함
const ps = call('adm_peakSave', [tok, { period: '2026-12', file: 'p12.xlsx', rows: [{ camp: '안양1캠프', code: '723A', date: '2026-12-23', qty: 310 }, { camp: '안양1캠프', code: '723A', date: '2026-12-25', qty: 330 }] }]);
call('adm_routeSave', [tok, { campId: cid, code: '800A' }]); const mL = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '800', toCampId: cid, toNum: '801', date: '2026-12-30' }, false]); // 상관없는 더 늦은 예약
const pk = J('pkMap_(true)');
ok(((pk.q || {})['2026-12-23'] || {})['안양1|723A'] === 310 && pk.q['2026-12-23']['안양1|209A'] === undefined, '2-1a 적용일 전 날짜(12/23)에는 새 번호 209A 칸에 옛 수량을 붙이지 않음 (' + JSON.stringify((pk.q || {})['2026-12-23']) + ')');
ok(ps.ok && ((pk.q || {})['2026-12-25'] || {})['안양1|209A'] === 330 && pk.q['2026-12-25']['안양1|723A'] === 330, '2-1b 적용일 전: 12/25 피크 물량이 새 번호 209A 로도 보임 (' + JSON.stringify((pk.q || {})['2026-12-25']) + ' ' + (ps.msg || '') + ')');
ri = call('api_routeInfo', [TA, cid]);
const t723 = String(img(ri, '723 지도')).split(',');
ok(['723A', '723B', '723C', '723D', '209A', '209B', '209C', '209D'].every((x) => t723.indexOf(x) >= 0), '2-2 적용일 전: 723 사진이 옛 번호(723A)에도 · 새 번호(209A)에도 보임 (' + t723.join(',') + ')');
ok(note(ri, '723A') === '723A' && note(ri, '번호만') === '723', '2-3 적용일 전: 기사 글은 아직 쓰는 옛 번호에 그대로 (번호만 적은 글도: ' + note(ri, '번호만') + ')');
ok(ri.maps.length === 1 && ri.maps[0].units.indexOf('723B') >= 0 && ri.maps[0].units.indexOf('209B') >= 0, '2-4 적용일 전: 지도 가이드가 723B · 209B 둘 다 (' + ri.maps[0].units.join(',') + ')');
ok(img(ri, '900 지도') === '900C' && img(ri, '캠프 입구') === '', '2-5 안 바뀌는 노선 · 캠프 공통 사진은 그대로');
let rg = call('api_routeInfo', [TA, gid]);
ok(rg.ok && String(img(rg, '110 지도')).split(',').sort().join() === '212A,212B' && note(rg, '110A') === '212A' && !rg.images.some((x) => x.desc === '캠프 입구') && !rg.notes.some((x) => /캠프 공통/.test(x.text)), '2-6 다른 캠프로 가는 노선: 새 캠프(군포1) 212A · 212B 에 옛 사진 · 글이 따라옴 (캠프 공통 사진 · 글은 안 따라옴)');

// ── 3. 적용일 (12/24)
at('2026-12-24T00:10:00');
ev('rcApplyDue_(); 1');
const R2 = RT(), n209 = R2.filter((x) => x.campId === cid && /^209/.test(x.code) && x.status === '사용');
ok(n209.length === 1 && n209[0].code === '209ABCD', '3 적용: 209ABCD 사용 (' + R2.filter((x) => x.campId === cid).map((x) => x.code + ':' + x.status).join(',') + ')');
ok(/723AB 입차 21:30/.test(n209[0].guide) && /723CD 는 3번 도크/.test(n209[0].guide), '3-1 기사 안내: 옛 줄 둘(723AB · 723CD)의 안내가 새 줄로 (' + JSON.stringify(n209[0].guide) + ')');
ok(/\[안양1캠프 723AB 메모\]\n\[원청단가 이력\]/.test(n209[0].memo) && /\[안양1캠프 723CD 메모\]\nC: 26년 850/.test(n209[0].memo) && n209[0].memo.length <= 1000, '3-2 메모: 옛 줄 메모가 새 줄 뒤에 붙음');
const n203 = R2.find((x) => x.campId === cid && x.code === '203C');
ok(n203 && n203.guide === '116C 지하 상차', '3-3 116C 안내 → 203C');
ri = call('api_routeInfo', [TA, cid]);
ok(ri.routes.indexOf('209A') >= 0 && ri.routes.indexOf('723A') < 0, '3-4 노선 목록: 209A 있음 · 723A 없음');
ok(img(ri, '723 지도') === '209A,209B,209C,209D' && img(ri, '116 지도') === '203C', '3-5 사진: 새 번호로 (' + img(ri, '723 지도') + ' · ' + img(ri, '116 지도') + ')');
ok(note(ri, '723A') === '209A', '3-6 기사 글: 723A → 209A');
ok(note(ri, '번호만') === '209', '3-6b 번호만 적은 글: 723 → 209 (' + note(ri, '번호만') + ')');
ok(J('pkMap_(true)').q['2026-12-23']['안양1|209A'] === 310, '3-6c 적용된 뒤에는 지난 날짜 칸도 예전처럼 이어짐');
ok(ri.maps.length === 1 && ri.maps[0].units.join() === '209B' && ri.maps[0].code === '209B', '3-7 지도 가이드: 209B (' + JSON.stringify(ri.maps[0]) + ')');
ok((ri.guides || []).some((g) => g.code === '209ABCD' && /723AB 입차/.test(g.text)), '3-8 기사앱 노선 기본 안내가 209ABCD 로 나옴');
ok(JSON.stringify(ri).indexOf('원청단가') < 0, '3-9 메모(원청단가 이력)는 기사앱 응답에 없음');
ok(img(ri, '110 지도') === '110A,110B' && note(ri, '110A') === '110A', '3-10 다른 캠프로 간 노선의 자료: 옛 캠프에서는 옛 표시 그대로');
rg = call('api_routeInfo', [TA, gid]);
ok(String(img(rg, '110 지도')).split(',').sort().join() === '212A,212B' && note(rg, '110A') === '212A', '3-11 군포1: 212A · 212B 에 옛 사진 · 글');
ok(rg.notes.find((x) => /^110A/.test(x.text)).mine === false && ri.notes.find((x) => /^723A/.test(x.text)).mine === true, '3-12 다른 캠프에서 따라온 글은 여기서 고칠 수 없음(내 글 표시 없음) · 같은 캠프 글은 그대로 내 글');
// 품앗이 일감 정보
const info = J("pmJobInfo_({ campId: '" + cid + "', route: '209AB', date: '2026-12-26', qty: '' })");
ok(info.images.length === 2 && info.images[0].desc === '723 지도' && info.images[0].route === '209ABCD' && info.images[1].desc === '캠프 입구', '4 품앗이 일감(209AB): 옛 723 사진 먼저 · 캠프 공통 (' + info.images.map((x) => x.desc + ':' + x.route).join('|') + ')');
ok(info.addrs.length === 2 && info.addrs[0].label === '723 전용' && info.addrs[0].mine === true, '4-1 품앗이 일감: 옛 번호로 묶인 전용 입차지가 맨 위');
ok(info.notes.some((x) => /^723A 아파트/.test(x.text) && x.route === '209A') && info.rguide.length === 1, '4-2 품앗이 일감: 옛 번호 기사 글 · 노선 기본 안내');
const info2 = J("pmJobInfo_({ campId: '" + cid + "', route: '900C', date: '2026-12-26', qty: '' })");
ok(info2.images.map((x) => x.desc).join() === '900 지도,캠프 입구' && info2.addrs.length === 1, '4-3 다른 노선(900C) 일감에는 723 사진 · 전용 입차지가 안 섞임');
// 자료 자체는 그대로 (고쳐 쓰지 않음)
ok(J("readAll_(SH.CIMG).filter(function (x) { return x.desc === '723 지도'; })[0].route") === '723A,723B,723C,723D' && J("readAll_(SH.RNOTE).filter(function (x) { return /^723A/.test(x.text); })[0].route") === '723A', '5 저장된 사진 표시 · 글의 노선은 옛 번호 그대로 (읽을 때만 이음)');
// 새 줄에 사무실이 이미 적어 둔 안내는 덮지 않음
at('2026-12-25T09:00:00');
call('adm_routeSave', [tok, { campId: cid, code: '300A' }]); call('adm_routeSave', [tok, { campId: cid, code: '400A' }]);
r = rt(cid, '300A'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '옛 300 안내' }]);
r = rt(cid, '400A'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '사무실이 새로 적은 400 안내' }]);
const m4 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '300', toCampId: cid, toNum: '400', date: '2026-12-25' }, false]);
ok(m4.ok && rt(cid, '400A').guide === '사무실이 새로 적은 400 안내', '6 새 줄에 이미 안내가 있으면 그대로 (' + (m4.msg || '') + ')');
// 다른 캠프로 간 노선(110 → 군포1 212): 옛 캠프가 옛 번호로 이관 뒤에 새로 만든 자료는 따라오지 않음
add(cid, '이관 뒤 안양 110 새 사진', '110A', 7);
rg = call('api_routeInfo', [TA, gid]);
ok(!rg.images.some((x) => x.desc === '이관 뒤 안양 110 새 사진') && rg.images.some((x) => x.desc === '110 지도'), '6-1 이관 뒤 옛 캠프에서 옛 번호로 새로 올린 사진은 새 캠프로 안 따라옴 (이관 전 사진은 그대로 따라옴)');
// 다른 캠프로 간 노선의 지도 가이드: 옛 줄이 정지(떠남)일 때만 따라옴 · 옛 캠프가 그 번호를 다시 쓰면 안 따라옴 · 새 캠프 자료는 옛 캠프로 거꾸로 안 옴
const g2 = call('adm_gdSave', [tok, { name: '110A 순서', rk: rt(cid, '110AB').id, zone: 'A', pub: true, lines: [[[37.39, 126.92], [37.4, 126.93]]], pins: [] }]);
rg = call('api_routeInfo', [TA, gid]);
ok(g2.ok && rg.maps.some((m) => m.name === '110A 순서' && m.units.join() === '212A'), '6-2 다른 캠프로 간 노선의 지도 가이드가 새 캠프 212A 로 (' + JSON.stringify(rg.maps.map((m) => m.name + ':' + m.units.join('/'))) + ')');
add(gid, '군포 212 새 사진', '212A', 8);
r = rt(cid, '110AB'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, status: '사용' }]); // 옛 캠프가 110AB 를 다시 씀
rg = call('api_routeInfo', [TA, gid]); ri = call('api_routeInfo', [TA, cid]);
ok(!rg.maps.some((m) => m.name === '110A 순서') && ri.maps.some((m) => m.name === '110A 순서' && m.units.join() === '110A'), '6-3 옛 캠프가 그 번호를 다시 쓰면 그 줄의 가이드는 옛 캠프에만');
ok(!ri.images.some((x) => x.desc === '군포 212 새 사진') && img(ri, '이관 뒤 안양 110 새 사진') === '110A', '6-4 새 캠프(군포1 212A) 자료는 옛 캠프(안양1 110A)로 거꾸로 따라오지 않음');
r = rt(cid, '110AB'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, status: '정지' }]);
// 검토 반영: 나뉜 줄 · 글자가 안 겹치는 줄 · 옛 번호를 다시 쓰는 경우
['500ABCD', '510C', '520A'].forEach((code) => call('adm_routeSave', [tok, { campId: cid, code }]));
['600AB', '600CD', '610AB'].forEach((code) => call('adm_routeSave', [tok, { campId: cid, code }]));
r = rt(cid, '500ABCD'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '500 안내', memo: '500 메모' }]);
r = rt(cid, '510C'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, guide: '510C 안내', memo: '510C 메모' }]);
const m5 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '500', toCampId: cid, toNum: '600', date: '2026-12-25' }, false]);
ok(m5.ok && rt(cid, '600AB').guide === '500 안내' && rt(cid, '600CD').guide === '500 안내' && /500 메모/.test(rt(cid, '600CD').memo), '7 한 줄이 두 줄로 나뉜 이관(500ABCD → 600AB · 600CD): 두 줄 모두에 안내 · 메모 ' + (m5.msg || ''));
const m6 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '510', toCampId: cid, toNum: '610', date: '2026-12-25' }, false]);
const r610 = RT().filter((x) => x.campId === cid && /^610/.test(x.code));
ok(m6.ok && !rt(cid, '610AB').guide && !/510C/.test(rt(cid, '610AB').memo || ''), '8 글자가 안 겹치는 줄(510C → 610AB)에는 안내 · 메모를 붙이지 않음 (' + r610.map((x) => x.code + ':' + (x.guide || '-')).join(',') + ')');
add(cid, '옛 520 지도', '520A', 6);
const m7 = call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '520', toCampId: cid, toNum: '620', date: '2026-12-25' }, false]);
at('2026-12-26T09:00:00');
r = rt(cid, '520A'); call('adm_routeSave', [tok, { id: r.id, seen: r.updatedAt, status: '사용' }]); // 옛 번호를 다시 씀
ri = call('api_routeInfo', [TA, cid]);
ok(m7.ok && ri.routes.indexOf('520A') >= 0 && ri.routes.indexOf('620A') >= 0 && img(ri, '옛 520 지도') === '520A', '9 이관 뒤 옛 번호(520A)를 다시 쓰면 그 번호 자료는 그 번호에만 (새 번호 620A 에 섞이지 않음: ' + img(ri, '옛 520 지도') + ')');
console.log(bad ? 'FAIL ' + bad + '건' : '모두 OK'); process.exit(bad ? 1 : 0);
