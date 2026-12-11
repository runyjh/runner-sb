// (S663) 업무 마감 보고: 근무일 = 스케줄 날짜 · 근무자만 · 20:00 마감 · 협업은 다른 아이디만 · 물량조율은 내 노선 코드만 · 메뉴 기본 꺼짐
//  사용: node sbtest/ts663.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', STL_IDS_V2: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const clock = (s) => KDate.__setClock(() => Date.parse(s + '+09:00'));
clock('2026-12-10T09:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
call('adm_campSave', [tok, { name: '인천7캠프', rot: 'D1,D2' }]);
const camps = call('adm_routeAll', [tok]).camps, C1 = camps.find((c) => c.name === '군포1캠프').id, C2 = camps.find((c) => c.name === '인천7캠프').id;
['404D', '405AB', '406C'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_routeSave', [tok, { campId: C2, code: '700A' }]);
const NM = { A: '김러너', B: '박하늘', C: '최휴무', X: '이인천' };
const base = { A: '404D', B: '405AB', C: '406C', X: '700A' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: '고정', phone: '010-4000-20' + (10 + i), schCampId: k === 'X' ? C2 : C1, baseRoute: base[k] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const DAY = '2026-12-11';
call('adm_schSave', [tok, [{ row: D.A, date: DAY, value: '404D', old: '' }, { row: D.B, date: DAY, value: '405AB', old: '' }, { row: D.C, date: DAY, value: '휴무', old: '' }, { row: D.X, date: DAY, value: '700A', old: '' }]]);

// 0 메뉴 기본 꺼짐 → 막힘 · 켜면 열림
clock('2026-12-11T07:10:00');
let g = call('api_eodGet', [T.A]);
t(!g.ok, '0 메뉴가 기본으로 꺼져 있어 기사앱에서 막힘 ' + JSON.stringify(g).slice(0, 80));
const on = call('adm_appCfgSet', [tok, { menu: { eod: true } }]);
g = call('api_eodGet', [T.A]);
t(g.ok && g.date === DAY && g.open && g.deadline === DAY + ' 20:00', '1 아침 07:10 → 근무일 12/11 · 마감 그날 20:00 ' + JSON.stringify(on).slice(0, 60) + ' ' + g.date + ' ' + g.deadline);
t(g.work && g.work.routes === '404D' && JSON.stringify(g.campCodes) === JSON.stringify(['404D', '405A', '405B', '406C']), '2 내 노선 · 캠프 노선 코드(한 글자씩) ' + JSON.stringify(g.work) + JSON.stringify(g.campCodes));
t(JSON.stringify((g.roster || []).map((p) => p.name)) === JSON.stringify(['박하늘']), '3 아이디 목록 = 그날 같은 캠프 근무자 (나 · 휴무 · 다른 캠프 빠짐) ' + JSON.stringify(g.roster));
const gc = call('api_eodGet', [T.C]);
t(gc.ok && gc.none && !gc.work, '4 휴무자는 보고 화면 없음');
const sc = call('api_eodSave', [T.C, { date: DAY, qty: 10 }]);
t(!sc.ok && /근무가 없/.test(sc.msg || sc.error || JSON.stringify(sc)), '5 휴무자는 저장도 막힘 ' + JSON.stringify(sc).slice(0, 90));

// 저장 검증
const err = (p) => { const r = call('api_eodSave', [T.A, Object.assign({ date: DAY, qty: 230, items: [] }, p)]); return r.ok ? '' : JSON.stringify(r); };
t(/아이디/.test(err({ items: [{ kind: '협업', login: 'adrv01', route: '405A', qty: 5 }] })), '6 내 아이디로 협업 줄은 막힘');
t(/물량조율/.test(err({ items: [{ kind: '물량조율', route: '405A' }] })), '7 물량조율은 내 노선 코드만');
t(/마감 수량/.test(err({ qty: '' })) && /마감 수량/.test(err({ qty: -1 })) && /마감 수량/.test(err({ qty: 1.5 })), '8 마감 수량은 0 이상 정수 필수');
t(/두 번/.test(err({ items: [{ kind: '협업', login: 'bdrv01', route: '405A', qty: 5 }, { kind: '협업', login: 'BDRV01', route: '405a', qty: 3 }] })), '9 같은 아이디 · 같은 노선 두 줄은 막힘');
t(/근무일/.test(err({ date: '2026-12-10' })), '10 다른 근무일로 저장 막힘');
t(/오래/.test(err({ items: undefined })), '10-2 줄 목록이 없으면(옛 화면) 막힘 — 기존 줄이 지워지지 않게');
t(/노선 코드/.test(err({ items: [{ kind: '협업', login: 'someone9', route: '999Z', qty: 3 }] })), '10-3 직접 입력 협업도 등록된 노선 코드만');
t(/마감 수량/.test(err({ qty: true })) && /마감 수량/.test(err({ qty: '1e2' })) && /마감 수량/.test(err({ qty: [5] })), '10-4 수량에 true · 1e2 · [5] 막힘');
t(JSON.stringify(ev("JSON.stringify([eodCodes_('405AB1'), eodCodes_('cp405test'), eodCodes_('405AB · 404D(D1)')])")) === JSON.stringify(JSON.stringify([[], [], ['405A', '405B', '404D']])), '10-6 노선 글자 읽기: 405AB1 · cp405test 는 노선 아님');
t(/두 번/.test(err({ items: [{ id: 'EIx', kind: '협업', login: 'bdrv01', route: '405A', qty: 5 }, { id: 'EIx', kind: '협업', login: 'bdrv01', route: '405B', qty: 3 }] })), '10-5 같은 줄 번호 두 번 막힘');

// 정상 저장
let s = call('api_eodSave', [T.A, { date: DAY, qty: 230, memo: '  비 와서\n늦음 ', items: [{ kind: '협업', login: 'bdrv01', route: '405A', qty: 15 }, { kind: '협업', login: 'newguy77', route: '406C', qty: 4 }, { kind: '물량조율', route: '404D', qty: 99 }] }]);
t(s.ok && s.date === DAY, '11 제출됨 ' + JSON.stringify(s).slice(0, 90));
const dbl = call('api_eodSave', [T.A, { date: DAY, qty: 230, items: [] }]);
t(!dbl.ok && /이미 제출/.test(dbl.msg), '11-2 두 번 누른 첫 제출은 막힘 (덮지 않음) ' + dbl.msg);
g = call('api_eodGet', [T.A]);
const co = g.items.find((x) => x.login === 'bdrv01'), man = g.items.find((x) => x.login === 'newguy77'), adj = g.items.find((x) => x.kind === '물량조율');
t(g.report.qty === 230 && g.report.memo === '비 와서 늦음', '12 마감 수량 · 한마디 저장 (공백 정리)');
t(co && co.ownerId === D.B && co.owner === '박하늘' && !co.manual && co.status === '대기', '13 목록에서 고른 아이디 → 주인 연결 · 대기');
t(man && man.manual && !man.ownerId, '14 직접 입력 아이디 → 직접 입력 표시 · 주인 없음');
const s14 = call('api_eodSave', [T.A, { ver: g.report.ver, date: DAY, qty: 230, items: g.items.map((x) => ({ id: x.id, kind: x.kind, login: x.login, route: x.route, qty: x.qty })).concat([{ kind: '협업', login: 'xdrv01', route: '700A', qty: 2 }]) }]);
const g14 = call('api_eodGet', [T.A]), xi = g14.items.find((x) => x.login === 'xdrv01');
t(s14.ok && xi && xi.manual && !xi.owner && !xi.ownerId, '14-2 직접 입력한 다른 캠프 아이디: 주인 이름은 기사앱에 안 내려감 ' + JSON.stringify(xi));
g = g14;
t(adj && adj.qty === '' && adj.ownerId === D.A, '15 물량조율은 수량 없이 저장 (보낸 수량 무시)');
// 주인 확인 카드
const gb = call('api_eodGet', [T.B]);
t(gb.asks && gb.asks.length === 1 && gb.asks[0].name === '김러너' && gb.asks[0].route === '405A' && gb.asks[0].qty === 15, '16 박하늘 화면에 확인 카드 1건');
const ack = call('api_eodAck', [T.B, co.id, '맞아요', { route: '405A', qty: 15 }]);
const ackBad = call('api_eodAck', [T.X, co.id, '맞아요', { route: '405A', qty: 15 }]);
const ackOld = call('api_eodAck', [T.B, co.id, '맞아요', { route: '405A', qty: 14 }]);
t(!ackOld.ok && /바뀌었/.test(ackOld.msg), '17-2 카드를 본 뒤 내용이 바뀌었으면 답이 안 들어감');
t(ack.ok && !ackBad.ok, '17 주인만 확인 가능');
// 수정: 협업 수량 바꾸면 확인 초기화 · 빠진 줄은 삭제
const stale = call('api_eodSave', [T.A, { ver: 'xx|0', date: DAY, qty: 1, items: [] }]);
t(!stale.ok && /먼저 고쳐/.test(stale.msg), '17-3 오래된 화면(버전 다름)은 저장 막힘');
s = call('api_eodSave', [T.A, { ver: g.report.ver, date: DAY, qty: 231, items: [{ id: co.id, kind: '협업', login: 'bdrv01', route: '405A', qty: 16 }, { id: adj.id, kind: '물량조율', route: '404D' }] }]);
g = call('api_eodGet', [T.A]);
const co2 = g.items.find((x) => x.id === co.id);
t(s.ok && g.items.length === 2 && co2.qty === 16 && co2.ack === '' && g.report.qty === 231, '18 수정: 수량 바뀌면 주인 확인 초기화 · 지운 줄 사라짐');
const ad = call('adm_eodDay', [tok, DAY]);
const rows = (ad.rows || []).map((r) => r.name + ':' + (r.report ? r.report.qty : '미제출'));
t(ad.ok && JSON.stringify(rows.sort()) === JSON.stringify(['김러너:231', '박하늘:미제출', '이인천:미제출'].sort()) && ad.items.length === 2, '19 관리자: 그날 근무자 전부 + 미제출 · 휴무 빠짐 ' + JSON.stringify(rows));
t(ad.rows.find((r) => r.name === '김러너').report.edits === 2, '20 수정 횟수 2');

// 시간: 20:00 지나면 막힘 · 21:00 부터 다음 근무일
clock('2026-12-11T20:00:30');
g = call('api_eodGet', [T.A]); s = call('api_eodSave', [T.A, { ver: g.report && g.report.ver, date: DAY, qty: 1, items: [] }]);
t(g.ok && !g.open && !s.ok && /20:00/.test(JSON.stringify(s)), '21 20:00 지나면 수정 막힘');
clock('2026-12-11T21:05:00');
g = call('api_eodGet', [T.A]);
t(g.ok && g.date === '2026-12-12' && g.open && g.none, '22 21:00 부터는 다음 근무일(12/12) · 스케줄 없으면 보고 없음 ' + g.date);
clock('2026-12-11T19:59:00');
// 승인된 줄은 기사가 못 바꿈
ev("(function(){ var x = readAll_(SH.EODI).filter(function(o){ return o.id === '" + co.id + "'; })[0]; writeFields_(SH.EODI, x._row, { status: EOD_ST.OK }); })(); 1");
const g23 = call('api_eodGet', [T.A]);
s = call('api_eodSave', [T.A, { ver: g23.report.ver, date: DAY, qty: 231, items: [{ id: adj.id, kind: '물량조율', route: '404D' }] }]);
t(!s.ok && /러너/.test(JSON.stringify(s)), '23 러너가 확인한 줄은 기사가 지울 수 없음');
t(call('adm_eodDay', [tok, DAY]).rows.find((r) => r.name === '김러너').report.edits === 2, '23-2 막히면 아무것도 저장 안 됨 (수정 횟수 그대로)');
// 메뉴 끄면 다시 막힘
call('adm_appCfgSet', [tok, { menu: { eod: false } }]);
t(!call('api_eodGet', [T.A]).ok && !call('adm_eodDay', [tok, DAY]).ok, '24 메뉴 끄면 기사앱 · 관리자 조회 모두 막힘');
call('adm_appCfgSet', [tok, { ex: [D.A] }]);
const ex = call('adm_eodDay', [tok, DAY]);
t(ex.ok && ex.rows.find((r) => r.name === '박하늘').noMenu && !ex.rows.find((r) => r.name === '김러너').noMenu && call('api_eodGet', [T.A]).ok && !call('api_eodGet', [T.B]).ok, '25 시범 운영(예외 기사만): 메뉴 없는 기사는 「메뉴 꺼짐」 (미제출로 안 셈)');
ev("(function(){ var r = readAll_(SH.DRIVERS).filter(function(o){ return o.id === '" + D.B + "'; })[0]; writeFields_(SH.DRIVERS, r._row, { status: ST.STOPPED }); })(); 1");
const ex2 = call('adm_eodDay', [tok, DAY]);
t(!ex2.rows.find((r) => r.name === '박하늘'), '26 정지 기사는 관리자 목록에서 빠짐');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
