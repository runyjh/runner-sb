// (S815) 업로드 표 강조(hl) = 마지막으로 표 복사·엑셀로 내보낸 뒤 바뀐 줄 — 「반영했어요」를 눌러도 남고 다시 내보내면 없어짐
//  사용: node sbtest/ts815.js <runner-allinone 폴더>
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
KDate.__setClock(() => Date.parse('2026-12-01T09:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const NM = { A: '기사A', B: '기사B' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: '고정', phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
ev("writeFields_(SH.DRIVERS, driverById_('" + D.B + "')._row, { subId1: 'bsub01' }); forgetDriver_(driverById_('" + D.B + "')); 1");
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
const upDone = (expId) => { const d = call('adm_schUpDiff', [tok]), chk = {}; d.diffs.forEach((x) => { chk[x.k] = x.now; }); const cp = [].concat(...(d.cp || []).filter((c) => c.cls === 'row').map((c) => c.ids)); return call('adm_schUpMark', [tok, { how: '반영 확인', chk, cp, expId }]); };
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const wk = ['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19'];
const sv = []; wk.forEach((d, i) => { sv.push({ row: D.A, date: d, value: '212A', old: '' }); sv.push({ row: D.B, date: d, value: i === 0 ? '고정휴무' : '213A', old: '' }); });
call('adm_schSave', [tok, sv]);
// 화면이 하는 그대로: 업로드 표 → 그 주차 출근 줄을 기록
const mark = (how) => { const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']); const rows = up.weeks[0].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]); return call('adm_schUpMark', [tok, { how, week: up.dates[0], target: up.target, to: up.dates[6], rows }]); };
let tick = 0; KDate.__setClock(() => Date.parse('2026-12-01T09:00:00+09:00') + (tick += 1500));
const hlK = (d) => (d.hl || []).map((x) => x.k).sort().join(',');
mark('엑셀');
let d = call('adm_schUpDiff', [tok]);
t(d.ok && Array.isArray(d.hl) && !d.hl.length && !d.diffs.length, '1 내보낸 직후 = 강조 없음 · 바뀐 줄 없음');
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-16', value: '213A', old: '212A' }]]);
d = call('adm_schUpDiff', [tok]);
const k16 = (d.diffs[0] || {}).k;
t(d.diffs.length === 1 && hlK(d) === k16, '2 스케줄 바뀜 → 바뀐 줄 1 · 강조 1 (같은 줄) ' + k16);
let a = call('adm_schUpAck', [tok, { keys: [k16], cp: [], chk: { [k16]: d.diffs[0].now } }]);
d = call('adm_schUpDiff', [tok]);
t(a.ok && !d.diffs.length && hlK(d) === k16, '3 [반영했어요] → 바뀐 줄 0 · 강조는 그대로 남음');
// 반영 기록이 4개 넘게 쌓여도 마지막 내보낸 기록은 남아 강조 기준이 됨
for (let i = 0; i < 5; i++) { call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-17', value: i % 2 ? '212A' : '213A', old: i % 2 ? '213A' : '212A' }]]); const d2 = call('adm_schUpDiff', [tok]); if (d2.diffs.length) call('adm_schUpAck', [tok, { keys: d2.diffs.map((x) => x.k), cp: [], chk: Object.fromEntries(d2.diffs.map((x) => [x.k, x.now])) }]); }
d = call('adm_schUpDiff', [tok]);
const nSnap = J("upsRead_().filter(function (o) { return stlYmdSafe_(o.week) === '2026-12-13'; }).length"), nExp = J("upsRead_().filter(function (o) { return stlYmdSafe_(o.week) === '2026-12-13' && upsIsExp_(o); }).length");
t(nExp === 1 && nSnap === 5 && /2026-12-16/.test(hlK(d)), '4 반영 기록 많이 쌓여도 내보낸 기록 1개 남음 (기록 ' + nSnap + ' · 내보낸 ' + nExp + ') · 강조 = 12/16 (12/17은 5번 바꿔 처음 값과 다름: ' + /2026-12-17/.test(hlK(d)) + ') ' + hlK(d));
mark('표 복사');
d = call('adm_schUpDiff', [tok]);
t(!d.hl.length && !d.diffs.length, '5 다시 표 복사 → 강조 없어짐');
call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-18', value: '고정휴무', old: '213A' }]]);
d = call('adm_schUpDiff', [tok]);
t(d.hl.length === 1 && d.hl[0].work === false && d.hl[0].date === '2026-12-18', '6 휴무로 바뀐 줄도 강조 목록에 (work false)');
// 7. 되돌림: 내보냄 → 바뀜 → 반영 → 처음 값으로 되돌림 → 어드민을 다시 고쳐야 함 (diffs 에 있음 · hl 에는 없음 → 화면이 둘을 합쳐 강조)
mark('엑셀');
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-19', value: '213A', old: '212A' }]]);
d = call('adm_schUpDiff', [tok]); const k19 = d.diffs[0].k;
call('adm_schUpAck', [tok, { keys: [k19], cp: [], chk: { [k19]: d.diffs[0].now } }]);
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-19', value: '212A', old: '213A' }]]);
d = call('adm_schUpDiff', [tok]);
t(d.diffs.some((x) => x.k === k19) && !d.hl.some((x) => x.k === k19), '7 되돌린 줄 = 반영할 줄(diffs)엔 있고 hl 엔 없음 → 화면이 합침 (ts806-browser 14)');
console.log(bad ? '문제 ' + bad : '모두 통과'); process.exitCode = bad ? 1 : 0;
