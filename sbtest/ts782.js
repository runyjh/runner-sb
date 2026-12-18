// (S782) 합친 목록 「📤 쿠팡 어드민 고칠 것」: 품앗이 줄을 바뀐 줄에 붙임 (row · week · new) · 줄마다 [반영했어요] · 「이 주 쿠팡에 올렸어요」
//  사용: node sbtest/ts782.js <runner-allinone 폴더>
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
const give = (date) => { call('api_pmGive', [T.A, { date, codes: ['212A'], price: 1100 }]); const jb = call('api_pmMine', [T.A, 'posted']).jobs.find((x) => x.date === date && x.status !== '취소'); call('api_pmApplyMany', [T.B, [jb.id], '']); const j2 = call('api_pmMine', [T.A, 'posted']).jobs.find((x) => x.id === jb.id); return call('api_pmPick', [T.A, [j2.apps[0].id]]); };
const cpOf = (r, date) => (r.cp || []).filter((c) => c.date === date);
// 0. 기록이 없을 때 품앗이 → 「new」 (첫 업로드에 들어감)
const wk2 = ['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
call('adm_schSave', [tok, wk2.map((d) => ({ row: D.A, date: d, value: '212A', old: '' })).concat(wk2.map((d) => ({ row: D.B, date: d, value: d === '2026-12-22' ? '고정휴무' : '213A', old: '' })))]);
give('2026-12-22');
let df = call('adm_schUpDiff', [tok]);
t(df.ok && df.has === false && df.diffs.length === 0 && cpOf(df, '2026-12-22').length === 1 && cpOf(df, '2026-12-22')[0].cls === 'new' && cpOf(df, '2026-12-22')[0].week === '2026-12-20', '1 올린 기록이 없으면 품앗이는 new (주 12/20) (' + JSON.stringify(df.cp) + ')');
// 1. 첫 주 올림 → 품앗이 확정 → 바뀐 두 줄과 한 줄로 (row)
let m = mark('엑셀');
give('2026-12-13');
df = call('adm_schUpDiff', [tok]);
const c13 = cpOf(df, '2026-12-13')[0] || {};
t(c13.cls === 'row' && c13.keys.length === 2 && df.diffs.length === 2 && c13.keys.every((k) => df.diffs.some((x) => x.k === k)), '2 올린 주의 품앗이 → row · 맡긴 · 받은 기사 바뀐 줄 2개 k (' + JSON.stringify(c13.keys) + ')');
t(cpOf(df, '2026-12-22')[0].cls === 'new', '3 12/22 은 아직 안 올린 주라 그대로 new');
// 3-0 (S782-4) 한쪽 기사를 아이디로 못 찾으면 묶지 않고 직접 확인(chk) · 아이디가 빈 경우도
{ const setIn = (v) => ev("const r = readAll_(SH.CPFIX).filter(function (o) { return o.id === '" + c13.id + "'; })[0]; writeFields_(SH.CPFIX, r._row, { innLogin: '" + v + "' }); 1");
  setIn('nobody99'); let d = call('adm_schUpDiff', [tok]);
  t((cpOf(d, '2026-12-13')[0] || {}).cls === 'chk' && d.diffs.filter((x) => x.date === '2026-12-13').length === 2, '3-0a 받은 기사 아이디를 못 찾으면 chk · 바뀐 줄 2개는 따로 남음');
  setIn(''); d = call('adm_schUpDiff', [tok]);
  t((cpOf(d, '2026-12-13')[0] || {}).cls === 'chk', '3-0b 받은 기사 아이디가 비었으면 chk');
  setIn('BDRV01@x'); d = call('adm_schUpDiff', [tok]);
  t((cpOf(d, '2026-12-13')[0] || {}).cls === 'row', '3-0c 아이디 대소문자 · @ 뒤는 같은 기사로');
  setIn('bdrv01'); }
t(c13.ids && c13.ids.length >= 1 && /^\d{4}-\d{2}-\d{2} 10:00$/.test(c13.due), '4 품앗이 줄 ids · 마감');
// 2. 다른 칸 수정 (그냥 바뀐 줄)
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-16', value: '휴무', old: '212A' }]]);
df = call('adm_schUpDiff', [tok]);
const p16 = df.diffs.find((x) => x.date === '2026-12-16');
t(df.diffs.length === 3 && p16 && p16.k === '2026-12-16|군포1|adrv01', '5 그냥 바뀐 줄도 k (' + (p16 && p16.k) + ')');
// 3. 줄마다 [반영했어요]: 그냥 줄 → 그 줄만
let a = call('adm_schUpAck', [tok, { keys: [p16.k], cp: [], chk: { [p16.k]: p16.now } }]);
t(a.ok && a.n === 1 && a.nk === 1 && a.partial === false && a.cpDone === 0 && a.diffs.length === 2 && !a.diffs.some((x) => x.date === '2026-12-16') && cpOf(a, '2026-12-13')[0].cls === 'row', '6 그냥 줄 [반영했어요] → 그 줄만 빠지고 품앗이 줄은 남음');
// 3-1 (S782-2) 화면에서 본 값과 지금이 다르면 아무것도 쓰지 않음
{ const al = J("readAll_(SH.PALERT).length"), sn = J("readAll_(SH.UPSNAP).length");
  let x = call('adm_schUpAck', [tok, { keys: c13.keys, cp: c13.ids, chk: { [c13.keys[0]]: '휴무인 줄 알았음' } }]);
  t(!x.ok && /바뀌었습니다/.test(x.msg) && J("readAll_(SH.PALERT).length") === al && J("readAll_(SH.UPSNAP).length") === sn && call('adm_cpFixList', [tok]).list.some((y) => y.date === '2026-12-13'), '6-1 화면 값과 다르면 거절 · 기록 · 알림 · 품앗이 그대로');
  x = call('adm_schUpAck', [tok, { keys: [c13.keys[0]], cp: c13.ids }]);
  t(!x.ok && call('adm_cpFixList', [tok]).list.some((y) => y.date === '2026-12-13'), '6-2 품앗이에 묶인 바뀐 줄을 다 보내지 않으면 거절');
  x = call('adm_schUpAck', [tok, { keys: ['2026-12-13|군포1|없는아이디'], cp: [] }]);
  t(!x.ok, '6-3 목록에 없는 줄은 거절'); }
const chk13 = {}; df = call('adm_schUpDiff', [tok]); df.diffs.forEach((x) => { if (c13.keys.indexOf(x.k) >= 0) chk13[x.k] = x.now; });
// 4. 품앗이 줄 [반영했어요] → 바뀐 두 줄 + 쿠팡 어드민 수정 줄 + 기사 알림
const al0 = J("readAll_(SH.PALERT).filter(function (x) { return x.kind === 'cpdone'; }).length");
a = call('adm_schUpAck', [tok, { keys: c13.keys, cp: c13.ids, chk: chk13 }]);
const al1 = J("readAll_(SH.PALERT).filter(function (x) { return x.kind === 'cpdone'; }).length");
t(a.ok && a.n === 2 && a.cpDone >= 1 && a.diffs.length === 0 && cpOf(a, '2026-12-13').length === 0, '7 품앗이 줄 [반영했어요] → 두 줄 + 품앗이 수정 줄 모두 정리');
t(al1 > al0, '8 맡긴 · 받은 기사에게 반영 완료 알림 (' + al0 + ' → ' + al1 + ')');
t(call('adm_cpFixList', [tok]).list.filter((x) => x.date === '2026-12-13').length === 0, '9 예전 목록(adm_cpFixList)에서도 빠짐');
// 5. 이미 정리한 줄을 다시 누르면 거절 (목록 새로 받으라는 말)
a = call('adm_schUpAck', [tok, { keys: c13.keys, cp: c13.ids }]);
t(!a.ok && /바뀌었습니다/.test(a.msg), '10 이미 반영한 줄은 거절');
t(!call('adm_schUpAck', [tok, {}]).ok && !call('adm_schUpAck', ['x', { keys: ['a'] }]).ok, '11 빈 요청 · 로그인 없음 거절');
// 6. 모두 반영했어요(반영 확인)는 안 올린 주의 품앗이(new)를 정리하지 않음
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-17', value: '휴무', old: '212A' }]]);
m = upDone();
t(m.ok && m.cpDone === 0 && cpOf(m, '2026-12-22').length === 1 && cpOf(m, '2026-12-22')[0].cls === 'new', '12 [모두 반영했어요]는 안 올린 주 품앗이를 건드리지 않음');
// 7. 그 주 표를 받음 → week (바뀐 줄 없음, 받은 표에 이미 들어 있음) · 받기만 해서는 정리 안 됨
{ const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']), ds = up.dates.slice(7, 14);
  const rows = up.weeks[1].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]);
  m = call('adm_schUpMark', [tok, { how: '표 복사', week: ds[0], target: ds[0] > up.target ? ds[0] : up.target, to: ds[6], rows }]); }
const c22 = cpOf(m, '2026-12-22')[0] || {};
t(c22.cls === 'week' && c22.week === '2026-12-20' && !m.diffs.some((x) => x.date === '2026-12-22'), '13 그 주를 받으면 week (받은 표에 들어 있음) · 바뀐 줄 없음 (' + JSON.stringify(c22) + ')');
t(call('adm_cpFixList', [tok]).list.some((x) => x.date === '2026-12-22'), '14 표를 받기만 해서는 정리 안 됨');
// 7-0 (S782-3) [모두 반영했어요]도 화면에서 본 목록과 다르면 거절 (그 사이 새 변경)
{ call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-18', value: '휴무', old: '212A' }]]);
  const d0 = call('adm_schUpDiff', [tok]), chk = {}; d0.diffs.forEach((x) => { chk[x.k] = x.now; });
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-14', value: '휴무', old: '212A' }]]);
  const sn = J("readAll_(SH.UPSNAP).length"), x = call('adm_schUpMark', [tok, { how: '반영 확인', chk, cp: [] }]);
  t(!x.ok && /바뀌었습니다/.test(x.msg) && J("readAll_(SH.UPSNAP).length") === sn, '13-1 [모두 반영했어요]: 화면을 본 뒤 새 변경이 생기면 거절 · 아무것도 안 씀');
  const x2 = call('adm_schUpMark', [tok, { how: '반영 확인' }]);
  t(!x2.ok, '13-2 [모두 반영했어요]: 화면 목록 없이 보내면 거절');
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-14', value: '212A', old: '휴무' }, { row: D.A, date: '2026-12-18', value: '212A', old: '휴무' }]]); }
// 7-1 (S782-2) [모두 반영했어요]는 받은 표에 들어 있는 주(week) 품앗이도 건드리지 않음
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-18', value: '휴무', old: '212A' }]]);
m = upDone();
t(m.ok && m.cpDone === 0 && (cpOf(m, '2026-12-22')[0] || {}).cls === 'week' && call('adm_cpFixList', [tok]).list.some((x) => x.date === '2026-12-22'), '14-1 [모두 반영했어요]는 week 품앗이를 정리하지 않음');
// 8. 「이 주 쿠팡에 올렸어요」 = 그 주 품앗이 ids 로 adm_cpFixDone
const cd = call('adm_cpFixDone', [tok, c22.ids]);
df = call('adm_schUpDiff', [tok]);
t(cd.ok && cd.n >= 1 && cpOf(df, '2026-12-22').length === 0, '15 「이 주 쿠팡에 올렸어요」 → 그 주 품앗이 정리');
// 9. 올린 주에 품앗이 → [모두 반영했어요] 로도 정리 (row)
give('2026-12-19');
df = call('adm_schUpDiff', [tok]);
const c19 = cpOf(df, '2026-12-19')[0] || {};
m = upDone();
t(c19.cls === 'row' && m.ok && m.cpDone >= 1 && cpOf(m, '2026-12-19').length === 0 && m.diffs.length === 0, '16 올린 주 품앗이는 [모두 반영했어요]로도 정리 (' + c19.cls + ')');
// 9-1 (S782-2) 같은 날 같은 이름의 다른 기사 변경은 품앗이 줄에 묶이지 않음
call('adm_createDriver', [tok, { name: '기사B', loginId: 'cdrv01', driverType: '고정', phone: '010-4000-2099', schCampId: C1, baseRoute: '213A' }]);
{ const DC = call('adm_listDrivers', [tok]).rows.find((d) => d.loginId === 'cdrv01');
  if (DC) {
    call('adm_schSave', [tok, [{ row: DC.id, date: '2026-12-15', value: '213A', old: '' }]]);
    mark('표 복사');
    call('adm_schSave', [tok, [{ row: DC.id, date: '2026-12-15', value: '휴무', old: '213A' }]]);
    give('2026-12-15');
    df = call('adm_schUpDiff', [tok]);
    const c15 = cpOf(df, '2026-12-15')[0] || {}, kc = df.diffs.filter((x) => x.date === '2026-12-15' && x.id === 'cdrv01').map((x) => x.k);
    t(c15.cls === 'row' && kc.length === 1 && c15.keys.indexOf(kc[0]) < 0, '16-1 동명이인 변경은 품앗이 줄에 안 묶임 (' + JSON.stringify(c15.keys) + ' / ' + kc + ')');
  } else t(false, '16-1 기사C 만들기 실패'); }
// 10. 화면
const AD = require('fs').readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
t(/📤 쿠팡 어드민 고칠 것 ' \+ \(M\.n \+ M\.nCk\) \+ '건/.test(AD) && /data-upa="/.test(AD) && /api\('adm_schUpAck'/.test(AD), '17 화면: 합친 목록 제목 · 줄마다 [반영했어요]');
t(/이 주 쿠팡에 올렸어요<\/button>/.test(AD) && /아직 안 올림 — 이 주 표를 받을 때 같이 들어갑니다/.test(AD), '18 화면: 받은 주 「이 주 쿠팡에 올렸어요」 · 안 올린 주는 단추 없음');
t(/bx\.classList\.add\('hidden'\); bx\.innerHTML = '';/.test(AD) && /cpw nw/.test(AD) && /cperr/.test(AD) && /data-upv="/.test(AD), '19 예전 🔄 상자는 늘 숨김 · 안 올린 주 회색 · 품앗이 읽기 실패 안내 · 화면 값 같이 보냄');
{ const a0 = AD.indexOf('  function updModel(r) {'), a1 = AD.indexOf('  function updMergedTable(rows, err) {');
  const f = new Function(AD.slice(a0, a1) + '; return updModel;')();
  const M = f({ diffs: [{ k: 'a', date: '2026-12-13' }, { k: 'b', date: '2026-12-13' }, { k: 'c', date: '2026-12-12' }], cp: [{ cls: 'row', keys: ['a', 'b'], date: '2026-12-13' }, { cls: 'week', week: 'w1', date: '2026-12-22' }, { cls: 'new', week: 'w2', date: '2026-12-29' }] });
  t(M.n === 2 && M.rows[0].d && M.rows[0].d.k === 'c' && M.rows[1].pm && M.rows[1].ds.length === 2 && M.wk.w1.length === 1 && M.nw.w2.length === 1 && M.nWk === 1 && M.nNw === 1, '20 화면 모델: 품앗이 두 줄은 한 줄 · 건수 2 (안 올린 주 제외)'); }
// 11. (S782-5) 마감 지난 줄이 있으면 [모두 반영했어요] 거절 (복사 · 엑셀에 빠진 줄까지 반영 완료가 되지 않게) · 줄마다는 됨
{ KDate.__setClock(() => Date.parse('2026-12-15T11:00:00+09:00'));
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-16', value: '212A', old: '휴무' }]]);
  const d = call('adm_schUpDiff', [tok]), x16 = d.diffs.find((x) => x.date === '2026-12-16' && x.id === 'adrv01');
  const sn = J("readAll_(SH.UPSNAP).length"), r = upDone();
  t(x16 && x16.late && !r.ok && /마감이 지난 줄/.test(r.msg) && J("readAll_(SH.UPSNAP).length") === sn, '21 마감 지난 줄이 있으면 [모두 반영했어요] 거절 · 아무것도 안 씀 (' + (r.msg || '') + ')');
  const a2 = x16 ? call('adm_schUpAck', [tok, { keys: [x16.k], cp: [], chk: { [x16.k]: x16.now } }]) : {};
  t(a2.ok && a2.n === 1, '22 마감 지난 줄도 줄마다 [반영했어요]는 됨'); }
t(J("upsIdKey_(' A Drv 01@x ')") === 'adrv01', '23 아이디 모양: 안쪽 공백 · 대소문자 · @ 뒤 통일');
t(/function updExpReg\(L, seq, cpSeen\)/.test(AD) && !/updSentKeep|updSentSet|UPSD\.sent|UPSD\.exp\b|updExpSave|copying/.test(AD) && /const done = \(\) => \{ updExpReg\(L, seq, cpSeen\)/.test(AD), '24 화면: 내보낸 기록은 서버에 · 복사가 된 뒤 기록');
t(/if \(M\.rows\.some\(\(o\) => o\.late\) \|\| \(\(UPSD\.r \|\| \{\}\)\.diffs \|\| \[\]\)\.some\(\(x\) => x\.late\)\)/.test(AD) && /\(err \|\| nLate \? '' :/.test(AD), '25 화면: 마감 지난 줄이 있으면 모두 반영 막음');
t(/grp = updPmGroups\(M2\)/.test(AD) && /:is\(\.updf, \.upd-tw\) \.cpw \.wh \.due/.test(AD), '26 업로드 창에도 품앗이 묶음 · 직접 확인 마감 글자 모양');
// 12. (S782-6) 그날 그 캠프에 모르는 줄이 있으면: 맡긴 · 받은 기사 줄을 모두 찾았을 때만 묶음
{ call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-23', value: '휴무', old: '213A' }]]);
  const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']), ds = up.dates.slice(7, 14);
  const rows = up.weeks[1].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]);
  const cp0 = rows.find((r) => r[0] === '2026-12-23');
  rows.push(['2026-12-23', cp0[1], 'zzz99', 'D1', '299A', '모르는기사']);
  call('adm_schUpMark', [tok, { how: '표 복사', week: ds[0], target: ds[0] > up.target ? ds[0] : up.target, to: ds[6], rows }]);
  give('2026-12-23');
  let d = call('adm_schUpDiff', [tok]); const c = cpOf(d, '2026-12-23')[0] || {};
  t(d.diffs.some((x) => x.id === 'zzz99' && !x.drv) && c.cls === 'row' && c.keys.length === 2, '27 모르는 줄이 있어도 두 기사 줄을 다 찾으면 row (' + c.cls + ')');
  ev("const r = readAll_(SH.CPFIX).filter(function (o) { return o.id === '" + c.id + "'; })[0]; writeFields_(SH.CPFIX, r._row, { innLogin: 'cdrv01' }); 1");
  d = call('adm_schUpDiff', [tok]);
  t((cpOf(d, '2026-12-23')[0] || {}).cls === 'chk', '28 한 기사 줄만 찾고 모르는 줄이 있으면 chk');
  // 「쿠팡에 고쳤어요」 · 「이 주 쿠팡에 올렸어요」는 지금 분류와 같을 때만
  const al = J("readAll_(SH.PALERT).length"), x = call('adm_cpFixDone', [tok, c.ids, { cls: 'week', week: '2026-12-20' }]);
  t(!x.ok && /바뀌었습니다/.test(x.msg) && J("readAll_(SH.PALERT).length") === al && call('adm_cpFixList', [tok]).list.some((y) => y.date === '2026-12-23'), '29 분류가 바뀐 묶음 단추는 거절 · 아무것도 안 씀');
  const y = call('adm_cpFixDone', [tok, c.ids, { cls: 'chk' }]);
  t(y.ok && y.n >= 1 && !call('adm_cpFixList', [tok]).list.some((z) => z.date === '2026-12-23'), '30 지금 분류와 같으면 정리'); }
// 13. (S782-7) 「이 주 쿠팡에 올렸어요」는 그 주 week 묶음 전부를 보내야 (같은 주에 새 묶음이 생기면 옛 단추 거절)
{ const r1 = call('adm_cpFixDone', [tok, ['없는id'], { cls: 'chk' }]);
  t(!r1.ok, '33 지금 목록에 없는 id로 「쿠팡에 고쳤어요」 거절');
  const r2 = call('adm_cpFixDone', [tok, [], { cls: 'week', week: '2026-12-20' }]);
  t(!r2.ok, '34 빈 묶음 거절'); }
// 14. (S782-9·10) 내보낸 기록(서버): 내보낸 뒤 값이 또 바뀌면 [모두 반영했어요] 거절 · 줄 반영은 두 값 확인 뒤에만 · 기록을 만든 화면만
{ call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-24', value: '휴무', old: '212A' }]]);
  let d = call('adm_schUpDiff', [tok]); const chk = {}; d.diffs.forEach((x) => { chk[x.k] = x.now; });
  const e = call('adm_schUpExp', [tok, { chk }]);
  t(e.ok && e.same === true && e.id && !d.diffs.some((x) => x.late), '35 내보낸 기록 남김 (id)');
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-24', value: '213A', old: '휴무' }]]);
  const sn = J("readAll_(SH.UPSNAP).length"), m2 = upDone(e.id);
  t(!m2.ok && /목록이 달라졌습니다/.test(m2.msg) && J("readAll_(SH.UPSNAP).length") === sn, '36 내보낸 뒤 값이 바뀌면 [모두 반영했어요] 거절 · 화면이 새로 받아도 (' + (m2.msg || '') + ')');
  const m2b = upDone('');
  t(!m2b.ok && /이 화면의 내보낸 기록이 아닙니다/.test(m2b.msg), '36-1 기록을 만들지 않은 화면(다른 탭 · 새로고침)은 거절');
  d = call('adm_schUpDiff', [tok]); const x24 = d.diffs.find((x) => x.date === '2026-12-24' && x.id === 'adrv01');
  const r1 = call('adm_schUpAck', [tok, { keys: [x24.k], cp: [], chk: { [x24.k]: x24.now } }]);
  t(!r1.ok && r1.expDiff && r1.expId === e.id && /내보낼 때 「휴무」/.test(r1.msg) && d.diffs.some((x) => x.k === x24.k), '37 줄 반영: 내보낸 값과 다르면 두 값을 알려 주고 안 씀');
  t(!call('adm_schUpAck', [tok, { keys: [x24.k], cp: [], chk: { [x24.k]: x24.now }, okExp: 'E다른기록' }]).ok, '37-1 다른 기록 id 로 확인하면 거절');
  const r2 = call('adm_schUpAck', [tok, { keys: [x24.k], cp: [], chk: { [x24.k]: x24.now }, okExp: r1.expId }]);
  t(r2.ok && r2.n === 1 && !r2.diffs.some((x) => x.k === x24.k), '38 확인(그 기록 id) 뒤에는 반영');
  const rec = J("JSON.parse(PropertiesService.getScriptProperties().getProperty('UPS_EXP'))");
  t(rec && !Object.prototype.hasOwnProperty.call(rec.chk, x24.k.toLowerCase()), '38-1 반영한 줄은 기록에서 빠짐 (다시 바뀌어도 옛 값으로 통과 안 함)');
  t(!call('adm_schUpExp', [tok, { chk: {} }]).ok, '39 빈 기록 거절');
  const m3 = upDone(e.id);
  t(m3.ok && m3.diffs.length === 0 && J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')") == null, '40 나머지는 기록과 같아 [모두 반영했어요] 됨 · 기록 지움 (' + (m3.msg || '') + ')');
  // 기록에만 있는 줄(원래대로 돌아감)이 있으면 막음
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-25', value: '휴무', old: '212A' }]]);
  d = call('adm_schUpDiff', [tok]); const c2 = {}; d.diffs.forEach((x) => { c2[x.k] = x.now; });
  const e3 = call('adm_schUpExp', [tok, { chk: c2 }]);
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-25', value: '212A', old: '휴무' }, { row: D.A, date: '2026-12-26', value: '휴무', old: '212A' }]]);
  const m4 = upDone(e3.id);
  t(!m4.ok && /목록이 달라졌습니다/.test(m4.msg), '41 내보낸 줄이 원래대로 돌아가 목록에서 사라져도 [모두 반영했어요] 막음');
  ev("PropertiesService.getScriptProperties().setProperty('UPS_EXP', '{깨짐'); 1");
  const m5 = upDone('');
  t(!m5.ok && /읽지 못했습니다/.test(m5.msg), '42 깨진 기록은 「기록 없음」으로 넘기지 않음');
  ev("PropertiesService.getScriptProperties().deleteProperty('UPS_EXP'); 1"); }
// 15. (S782-11) 기록이 지워졌는데 이 화면이 내보낸 id 를 들고 있으면 막음 · 내보낸 사이 바뀐 기록은 막음 · 표를 새로 받으면 그 기간 줄은 기록에서 뺌 · 깨진 기록도 줄 반영은 확인 뒤 가능
{ let d = call('adm_schUpDiff', [tok]); const c1 = {}; d.diffs.filter((x) => !x.late).forEach((x) => { c1[x.k] = x.now; });
  const e1 = call('adm_schUpExp', [tok, { chk: c1 }]);
  ev("PropertiesService.getScriptProperties().deleteProperty('UPS_EXP'); 1");
  const m1 = upDone(e1.id);
  t(!m1.ok && /기록이 지워졌습니다/.test(m1.msg), '43 내보낸 화면인데 기록이 지워졌으면 화면 목록으로 넘기지 않음');
  const c2 = Object.assign({}, c1); const k0 = Object.keys(c2)[0]; c2[k0] = '옛값';
  const e2 = call('adm_schUpExp', [tok, { chk: c2 }]);
  const m2 = upDone(e2.id);
  t(e2.ok && e2.same === false && !m2.ok && /맞지 않습니다/.test(m2.msg), '44 내보낸 값이 지금과 다르면 기록은 「맞지 않음」 → 모두 반영 막음');
  const e3 = call('adm_schUpExp', [tok, { chk: c1 }]);
  t(e3.same === true, '45 같은 줄을 다시 내보내면 맞음');
  const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']), ds = up.dates.slice(7, 14);
  const rows = up.weeks[1].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]);
  const mk = call('adm_schUpMark', [tok, { how: '표 복사', week: ds[0], target: ds[0] > up.target ? ds[0] : up.target, to: ds[6], rows }]);
  const rv = J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')");
  const left = rv ? Object.keys(JSON.parse(rv).chk) : [];
  t(mk.ok && !left.some((k) => k >= ds[0] && k.slice(0, 10) <= ds[6]), '46 표를 새로 받으면 그 주 기간 줄은 기록에서 빠짐 (' + left.length + ')');
  ev("PropertiesService.getScriptProperties().setProperty('UPS_EXP', ''); 1");
  d = call('adm_schUpDiff', [tok]); const y = d.diffs[0];
  if (y) { const a1 = call('adm_schUpAck', [tok, { keys: [y.k], cp: [], chk: { [y.k]: y.now } }]);
    const a2 = call('adm_schUpAck', [tok, { keys: [y.k], cp: [], chk: { [y.k]: y.now }, okExp: 'BAD' }]);
    const rv2 = J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')");
    t(!a1.ok && a1.expDiff && a1.expId === 'BAD' && a2.ok && (a2.diffs.length ? JSON.parse(rv2).stale === true : rv2 == null), '47 깨진(빈) 기록: 줄 반영은 확인 뒤 되고 깨진 기록은 「맞지 않음」으로 바뀜 (목록이 비면 지움)');
    if (a2.diffs.length) { const m6 = upDone(''); t(!m6.ok && /맞지 않습니다|이 화면의 내보낸 기록이 아닙니다/.test(m6.msg), '48 맞지 않음 기록이면 다시 내보낼 때까지 모두 반영 막힘'); } }
  else t(J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')") === '', '47 (바뀐 줄 없음)');
  ev("PropertiesService.getScriptProperties().deleteProperty('UPS_EXP'); 1"); }
// 16. (S782-13) 목록 답에 지금 기록 id · 내보낸 줄이 다 정리되면 기록도 끝 · 목록이 비었을 때 내보내기 기록은 남기지 않음
{ call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-25', value: '휴무', old: '212A' }]]);
  let d = call('adm_schUpDiff', [tok]); const one = d.diffs.find((x) => x.date === '2026-12-25' && x.id === 'adrv01');
  const e1 = call('adm_schUpExp', [tok, { chk: { [one.k]: one.now } }]);
  d = call('adm_schUpDiff', [tok]);
  t(e1.ok && d.expNow === e1.id, '49 목록 답에 지금 기록 id (expNow)');
  const a1 = call('adm_schUpAck', [tok, { keys: [one.k], cp: [], chk: { [one.k]: one.now } }]);
  t(a1.ok && (a1.diffs.length === 0 || J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')") == null) && a1.expNow === '', '50 내보낸 줄이 다 정리되면 기록 지움 → 화면 id 도 버림 (남은 줄 ' + a1.diffs.length + ')');
  if (!a1.diffs.length) { const e2 = call('adm_schUpExp', [tok, { chk: { 'x|y|z': '휴무' } }]); t(e2.ok && e2.empty && J("PropertiesService.getScriptProperties().getProperty('UPS_EXP')") == null, '51 목록이 비었으면 기록 안 남김'); } }
t(/r\.expNow !== UPSD\.expId && !UPSD\.reg\) UPSD\.expId = '';/.test(AD) && /UPSD\.got = \+\+UPSD\.seq;/.test(AD), '52 화면: 서버 기록 id 가 바뀌면 이 화면 id 버림 · 등록 전에 보낸 조회 답은 버림');
t(/a\.href = URL\.createObjectURL\(cpXlsx\(\[CP_HEAD\]\.concat\(rows\)\)\); a\.download = /.test(AD) && !/\/\/[^\n]*a\.download = '쿠팡_기사스케줄_바뀐줄_/.test(AD) && /a\.click\(\); setTimeout[^\n]*\n    let pr = null; try \{ pr = updExpReg\(L, seq, cpSeen\)/.test(AD), '31 화면: 바뀐 줄 엑셀이 실제로 내려받아짐 · 내린 뒤 기록');
t(/UPSD\.regFail = false; \} \/\* \(S782-15\)/.test(AD) && /writeText\(tsv\)\.then\(ok, fb\)/.test(AD) && /if \(UPSD\.reg\) return toast/.test(AD) && /if \(UPSD\.regFail\) return toast/.test(AD) && /r\.expDiff && !okExp/.test(AD) && /send\(r\.expId \|\| ''\)/.test(AD) && /expId: UPSD\.expId/.test(AD) && /const seq = updRegStart\(\); if \(!seq\) return;/.test(AD) && /function updLateNow\(\)/.test(AD), '32 화면: 내보내기 누른 순간부터 기록 끝까지 잠금 · 기록 id 같이 보냄 · 내보낸 값과 다르면 그 기록 id 로 다시 물음');
{ const GS = require('fs').readFileSync(path.join(SRC, 'Code.gs'), 'utf8'), m0 = GS.indexOf('function adm_schUpMark('), m1 = GS.indexOf('function adm_schUpSnap('), MK = GS.slice(m0, m1);
  const iSave = MK.indexOf('upsSave_(adds);'), iTrim = MK.indexOf('upsExpGetSoft_();'), iCp = MK.indexOf('upsCpClose_(a, markIds)');
  t(iSave > 0 && iTrim > iSave && iCp > iSave && /cpFail = cc\.fail;/.test(MK) && /softFail_\('내보낸 기록 손질'/.test(MK), '53 서버: 기준표 저장이 먼저 · 기록 손질 · 품앗이 정리는 그 뒤 (실패해도 표 저장은 됨)');
  const x0 = GS.indexOf('function adm_schUpExp('), XP = GS.slice(x0, GS.indexOf('function adm_schUpAck('));
  t(!/length > 400\)/.test(XP) && /> 4000000\)/.test(XP) && /const seen = Object\.create\(null\); \(Array\.isArray\(p\.cp\) \? p\.cp : \[\]\)/.test(XP), '54 서버: 400줄 한도 없음 · 내보낼 때 본 품앗이만 기록');
  const k0 = GS.indexOf('function adm_schUpAck('), AK = GS.slice(k0, GS.indexOf('function upsAck_('));
  t(/took\[lk\] = rec\.chk\[lk\]/.test(AK) && /if \(left\[lk\]\) rec\.chk\[lk\] = took\[lk\]/.test(AK) && /softFail_\('내보낸 기록 정리'/.test(AK), '55 서버: 줄 반영이 일부만 되면 못 쓴 줄의 내보낸 값 되돌림 · 쓴 뒤 정리 실패는 실패로 안 돌려줌');
  t(/cp: cpSeen \}\)/.test(AD) && /toast\('지금 고칠 줄이 없습니다\.'\)/.test(AD) && /function upDiffPaint\(\) \{\n    try \{ updLateNow\(\); \}/.test(AD) && /r\.cpFail \?/.test(AD), '56 화면: 본 품앗이 같이 보냄 · 빈 목록 안내 · 그릴 때 마감 다시 매김 · 품앗이 정리 실패 안내'); }
{ const GS = require('fs').readFileSync(path.join(SRC, 'Code.gs'), 'utf8'), AK = GS.slice(GS.indexOf('function adm_schUpAck('), GS.indexOf('function upsAck_(')), XP = GS.slice(GS.indexOf('function adm_schUpExp('), GS.indexOf('function adm_schUpAck('));
  t(/function upsCpClose_\(a, set\)/.test(GS) && /function adm_schCpRetry\(token\)/.test(GS) && /out\.cpRetry = rl\.length/.test(GS) && /const cc = upsCpClose_\(a, cs\); c = cc\.n; cpFail = cc\.fail; cpLost = cc\.lost;/.test(AK) && /out\.cpFail = cpFail;/.test(AK), '57 서버: 품앗이 반영 완료 실패 · 덜 됨 → 다시 하기 목록 (마감 지나도) · 줄 반영은 성공으로');
  t(/catch \(e\) \{\n      putBack\(true\);/.test(AK) && /if \(nk && !n\) \{ putBack\(\); bad\(\); \}/.test(AK), '58 서버: 줄 반영 0건 · 오류면 뺀 내보낸 값 되돌림');
  t(!/length > 20000\)/.test(XP) && /same = !cpNew &&/.test(XP) && /if \(p\.chk == null\) fail_\('관리자 화면이 새 버전으로/.test(GS), '59 서버: 줄 수 한도 없음 · 못 본 품앗이 · 읽기 오류면 same 아님 · 옛 화면은 새로고침 안내');
  t(/data-upd="cprt"/.test(AD) && /api\('adm_schCpRetry'\)/.test(AD) && /cpSeen = updCpSeen\(\), rows = upDiffCpRows\(true, L\)/.test(AD) && /cpSeen = updCpSeen\(\), rows = upDiffCpRows\(false, L\)/.test(AD) && /function upRenderChg\(\) \{\n    try \{ updLateNow\(\); \}/.test(AD), '60 화면: 품앗이 다시 하기 띠 · 줄 뽑는 순간 품앗이 같이 잡음 · 탭에서도 마감 다시 매김'); }
{ ev("PropertiesService.getScriptProperties().setProperty('UPS_CPRETRY', JSON.stringify({ ids: ['NOPE1'] }))"); const d1 = call('adm_schUpDiff', [tok]); const r1 = call('adm_schCpRetry', [tok]);
  t(d1.ok && d1.cpRetry === 0 && r1.ok && r1.cpDone === 0 && J("PropertiesService.getScriptProperties().getProperty('UPS_CPRETRY')") == null, '61 서버 실행: 다시 하기 목록에 없는 id 는 세지 않음 · [다시 하기] 뒤 남은 것 없으면 지움 (' + JSON.stringify([d1.cpRetry, r1.ok, r1.msg]) + ')'); }
{ ev("PropertiesService.getScriptProperties().setProperty('UPS_CPRETRY', '{bad json')"); const d2 = call('adm_schUpDiff', [tok]); const r2 = call('adm_schCpRetry', [tok]); const kept = J("PropertiesService.getScriptProperties().getProperty('UPS_CPRETRY')");
  const add2 = J("upsCpRetryAdd_(['X1'])"), kept2 = J("PropertiesService.getScriptProperties().getProperty('UPS_CPRETRY')");
  ev("PropertiesService.getScriptProperties().deleteProperty('UPS_CPRETRY')"); const add3 = J("upsCpRetryAdd_(['X1'])"), ids3 = J("upsCpRetryIds_()"); ev("PropertiesService.getScriptProperties().deleteProperty('UPS_CPRETRY')");
  t(d2.ok && d2.cpRetryErr && !r2.ok && kept === '{bad json' && add2 === false && kept2 === '{bad json' && add3 === true && ids3.join() === 'X1', '62 서버 실행: 다시 하기 목록이 깨지면 덮어쓰기 · 지우기 안 함 · 화면에 읽기 오류 알림 (' + JSON.stringify([d2.cpRetryErr, r2.ok, add2, add3]) + ')');
  t(/data-upd="cprt"/.test(AD) && /if \(k === 'cprt'\) return upDiffRetry\(b\);/.test(AD) && /const rt2 = updRtBand\(u\);/.test(AD) && /r\.cpLost \?/.test(AD), '63 화면: 다시 하기 단추는 한 곳에서 처리 · 업로드 창에도 띠 · 다시 하기에도 못 남긴 경우 따로 안내'); }
{ const R3 = J("(function () { const ra = readAll_; readAll_ = function (sh) { if (sh === SH.CPFIX) return [{ id: 'X1', date: '2099-01-05', camp: '안양1', route: '212A', op: 'set', out: '갑', outLogin: 'a1', inn: '을', innLogin: 'b1', text: '1/5 212A · 갑 → 을', createdAt: '2026-12-18 07:00:00' }, { id: 'X2', date: '2099-01-05', camp: '안양1', route: '212B', op: 'set', out: '갑', outLogin: 'a1', inn: '을', innLogin: 'b1', text: '1/5 212B · 갑 → 을', createdAt: '2026-12-18 07:01:00' }]; return ra(sh); }; try { return [cpFixPend_(), cpFixPend_({ X1: 1 }), cpFixPend_({ X2: 1 })]; } finally { readAll_ = ra; } })()"), all = R3[0], sk = R3[1], sk2 = R3[2];
  const ids = (L) => [].concat(...L.map((o) => o.ids || [o.id]));
  t(all.length === 1 && ids(all).join() === 'X1,X2' && ids(sk).join() === 'X2' && ids(sk2).join() === 'X1', '64 서버 실행: 다시 하기 건은 묶기 전에 원래 줄 id 로 빠짐 · 같은 묶음의 다른 건은 남음 (' + JSON.stringify([ids(all), ids(sk), ids(sk2)]) + ')'); }
{ ev("PropertiesService.getScriptProperties().setProperty('UPS_CPRETRY', '')"); const e1 = (() => { try { J("upsCpRetryIds_()"); return false; } catch (e) { return true; } })(); ev("PropertiesService.getScriptProperties().deleteProperty('UPS_CPRETRY')");
  t(e1 && /if \(UPSD\.reg\) return toast/.test(AD.slice(AD.indexOf('function upDiffRetry('), AD.indexOf('function upDiffRetry(') + 300)), '65 서버 실행: 빈 글자 다시 하기 목록은 깨진 것 · 화면: 기록 중엔 다시 하기 막음'); }
{ ev("PropertiesService.getScriptProperties().setProperty('UPS_CPRETRY', JSON.stringify({ ids: [' X9 '] }))"); const ids9 = J("upsCpRetryIds_()");
  ev("PropertiesService.getScriptProperties().setProperty('UPS_CPRETRY', '{bad')"); const d9 = call('adm_schUpDiff', [tok]); ev("PropertiesService.getScriptProperties().deleteProperty('UPS_CPRETRY')");
  const GS = require('fs').readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
  t(ids9.join() === 'X9' && d9.ok && d9.cpRetryErr && d9.cpErr && !/keys\.length > 300/.test(GS) && /줄 반영 오류 뒤 품앗이 정리/.test(GS), '66 서버: 다시 하기 id 는 다듬은 값 · 목록 못 읽으면 품앗이 묶음 보류(cpErr) · 300 한도 없음 · 쓴 뒤 오류에도 품앗이 정리 (' + JSON.stringify([ids9, d9.cpRetryErr, d9.cpErr]) + ')'); }
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
