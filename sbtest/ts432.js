// (S432) 막아 둔 정산서를 대표 · 운영자의 「기사앱 미리 보기」에서만 보기 — 기사 본인 로그인은 어떤 경우에도 그대로 막힘
//  사용: node sbtest/ts432.js <runner-allinone 폴더>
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
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-11-20T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
let r0 = call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 820, 900]), pr('212', 'B', [1100, 880, 900, 890, 950]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]); if (!r0.ok) console.log('price', r0.msg);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const W = (id, f) => ev("writeFields_(SH.DRIVERS, driverById_('" + id + "')._row, " + JSON.stringify(f) + "); forgetDriver_(driverById_('" + id + "')); 1");
W(D.A, { subId1: 'asub01' });
S.props.STL_IDS_V2 = '1';
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [], loss = [];
const row = (kind, cid, route, d, qty, price, inc, fresh) => [kind, cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, inc, qty * price, qty * inc, qty * (price + inc), fresh || 0];
dates.forEach((d, i) => {
  if (i % 7 !== 0) raw.push(row('배송', i % 5 === 0 ? 'asub01' : 'adrv01', '212A', d, 150 + i, 1000, 50));
  if (i % 3 === 0) raw.push(row('배송', 'bdrv01', '212B', d, 120, 1100, 0));
  if (i % 7 !== 3) raw.push(row('배송', 'cdrv01', '213A', d, 170, 1200, 30));
  if (i % 10 === 0) raw.push(['재사용포장재 회수 인센티브', 'adrv01', '', d, '군포1캠프', '', '', 0, 0, 0, 0, 0, 0, 0, 12345]);
  if (i === 5) raw.push(row('미계약 라우트', 'bdrv01', '299Z', d, 30, 1000, 0));
  if (i === 6) raw.push(['시설 및 장비 사용료', 'RUNNERVENDOR', '', d, '', '', '', 0, 0, 0, 0, -50000, 0, -50000, 0]);
});
loss.push([dates[3], '군포1캠프', 'cdrv01', '분실', '상품', 1, 23000, '러너', 'W1', '물건']);

let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const fs = require('fs');
ev("appendObj_(SH.DRIVERS, { id: 'D9', loginId: 'boss', name: '유대표', title: '대표', status: ST.ACTIVE, schCamp: '운영자', createdAt: nowText_() }); 1");
const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss }]); if (!im.ok) console.log('import', im.msg);
const TA = ev("createSession_('" + D.A + "', true).token"), TB = ev("createSession_('" + D.B + "', true).token");
const pvA = () => call('adm_previewStart', [tok, D.A]).pv;
const blocked = (r) => !!r && r.ok === false && !r.slips && !r.first && !(r.months && r.months.length);
// ① 마감 전 (기본 설정): 기사는 목록이 비고 정산서도 거절 · 미리 보기는 보임
let s = call('api_mySettle', [TA, true]), sl = call('api_mySlip', [TA, '2026-11']);
ok(s.ok && s.months.length === 0 && !s.first && blocked(sl) && /마감/.test(sl.msg || ''), '1 기사 본인: 마감 전 달은 목록에 없고 정산서도 거절 (' + sl.msg + ')');
let pv = pvA(); let ps = call('api_mySettle', [pv, true]), psl = call('api_mySlip', [pv, '2026-11']);
ok(ps.ok && ps.months.some((m) => m.month === '2026-11') && ps.first && ps.first.slips.length === 1 && ps.first.slips[0].row.name === '기사A', '2 미리 보기: 마감 전 달도 목록에 있고 정산서가 열림');
ok(psl.ok && psl.slips[0].row.name === '기사A' && /숨김 상태/.test(psl.pvNote || '') && /마감 전/.test(psl.pvNote), '3 미리 보기 안내 띠: ' + psl.pvNote);
// ② 정산서 메뉴 끔
ev("appSetPut_('appMenu', JSON.stringify({ settle: false }), ''); 1");
s = call('api_mySettle', [TA, true]); sl = call('api_mySlip', [TA, '2026-11']);
ok(blocked(s) && s.code === 'MENU_OFF' && blocked(sl) && sl.code === 'MENU_OFF', '4 기사 본인: 메뉴를 끄면 목록 · 정산서 모두 MENU_OFF');
ok(call('api_checkSession', [TA]).menuOff.indexOf('settle') >= 0, '5 기사 본인 앱에는 정산서 메뉴가 꺼진 것으로 전달');
pv = pvA(); ps = call('api_mySettle', [pv, true]); psl = call('api_mySlip', [pv, '2026-11']);
ok(ps.ok && ps.first && psl.ok && psl.slips.length === 1 && /정산서 메뉴 꺼짐/.test(psl.pvNote), '6 미리 보기: 메뉴가 꺼져 있어도 열림 (' + psl.pvNote + ')');
ok(call('api_checkSession', [pv]).menuOff.indexOf('settle') < 0, '7 미리 보기 창에는 정산서 메뉴가 열려 보임');
// ③ 마감 + 표시 범위 「전부 숨김」 (메뉴는 다시 켬)
ev("appSetPut_('appMenu', JSON.stringify({ settle: true }), ''); 1");
const cl = call('adm_stlClose', [tok, '2026-11', true]), rg = call('adm_stlAppRangeSet', [tok, '전부 숨김']);
s = call('api_mySettle', [TA, true]); sl = call('api_mySlip', [TA, '2026-11']);
ok(cl.ok && rg.ok && s.ok && s.months.length === 0 && !s.first && blocked(sl), '8 기사 본인: 「전부 숨김」이면 마감한 달도 안 보임 (' + sl.msg + ')');
pv = pvA(); psl = call('api_mySlip', [pv, '2026-11']);
ok(psl.ok && psl.closed === true && /표시 범위 밖/.test(psl.pvNote), '9 미리 보기: 보임 (' + psl.pvNote + ')');
// ④ 기사가 미리 보기 권한을 얻을 길이 없음
ok(blocked(call('api_mySlip', ['PV' + 'a'.repeat(64), '2026-11'])) && blocked(call('api_mySettle', ['PV' + 'b'.repeat(64), true])), '10 지어낸 미리 보기 열쇠는 거절');
ev("cache_().put('ss:' + tokenHash_('" + TA + "'), JSON.stringify({ d: '" + D.A + "', c: Date.now(), e: Date.now() + 1e7, a: 1, pv: 1 }), 600); 1");
sl = call('api_mySlip', [TA, '2026-11']); s = call('api_mySettle', [TA, true]);
ok(blocked(sl) && s.months.length === 0 && !s.pvNote, '11 보통 로그인 기록에 미리 보기 표시가 섞여 있어도 무시 (그대로 막힘)');
ok(call('adm_previewStart', [TA, D.A]).ok !== true && call('adm_previewStart', ['x', D.A]).ok !== true, '12 기사 로그인으로는 미리 보기 열쇠를 만들 수 없음');
ev("appendObj_(SH.ADMINS, { id: 'A2', loginId: 'staff1', name: '직원', status: AST.ACTIVE, createdAt: nowText_() }); 1");
const tok2 = fresh().__sbLogin('staff1', true).token;
ok(call('adm_previewStart', [tok2, D.A]).ok !== true, '13 대표 · 운영자가 아닌 관리자도 미리 보기 불가');
// ⑤ 미리 보기는 그 기사 것만 · 읽기만 · 10분
const pB = call('api_mySlip', [pv, '2026-11']);
ok(pB.slips.every((x) => x.row.name === '기사A') && blocked(call('api_mySlip', [TB, '2026-11'])), '14 기사A 미리 보기 열쇠로는 기사A 정산서만 · 기사B 본인은 여전히 막힘');
const w = call('api_myProfileSave', [pv, {}, [], '']);
ok(w.ok === false && w.code === 'PREVIEW', '15 미리 보기에서는 저장 불가 그대로');
KDate.__setClock(() => Date.parse('2026-11-20T10:11:00+09:00'));
ok(blocked(call('api_mySlip', [pv, '2026-11'])), '16 10분이 지난 미리 보기 열쇠는 거절');
// ⑥ 다른 메뉴는 미리 보기에서도 그대로
ev("appSetPut_('appMenu', JSON.stringify({ pm: false }), ''); 1");
KDate.__setClock(() => Date.parse('2026-11-20T10:12:00+09:00'));
const pm = call('api_pmList', [pvA()]);
ok(pm.ok === false && pm.code === 'MENU_OFF', '17 정산서 말고 다른 꺼진 메뉴(품앗이)는 미리 보기에서도 꺼진 그대로');
const I = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8');
ok(/r\.pvNote \? '<div class="sl-warn"/.test(I), '18 기사앱 화면: 미리 보기 안내 띠');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
