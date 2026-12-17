// (S420) 어드민에 올린 표 기록 · 올린 뒤 스케줄이 바뀌면 알려 줌 (칸 수정 · 품앗이 · 날짜 지남 · 반영 확인 · 기록 정리)
//  사용: node sbtest/ts420.js <runner-allinone 폴더>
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
const upDone = () => { const d = call('adm_schUpDiff', [tok]), chk = {}; d.diffs.forEach((x) => { chk[x.k] = x.now; }); const cp = [].concat(...(d.cp || []).filter((c) => c.cls === 'row').map((c) => c.ids)); return call('adm_schUpMark', [tok, { how: '반영 확인', chk, cp }]); };
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const wk = ['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19'];
const sv = []; wk.forEach((d, i) => { sv.push({ row: D.A, date: d, value: '212A', old: '' }); sv.push({ row: D.B, date: d, value: i === 0 ? '고정휴무' : '213A', old: '' }); });
call('adm_schSave', [tok, sv]);
// 화면이 하는 그대로: 업로드 표 → 그 주차 출근 줄을 기록
const mark = (how) => { const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']); const rows = up.weeks[0].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]); return call('adm_schUpMark', [tok, { how, week: up.dates[0], target: up.target, to: up.dates[6], rows }]); };
let d0 = call('adm_schUpDiff', [tok]);
t(d0.ok && d0.has === false && !d0.diffs.length, '1 기록이 없으면 아무것도 없음');
let m = mark('엑셀');
t(m.ok && m.has && m.diffs.length === 0 && m.weeks.length === 1 && m.weeks[0].n === 13 && m.weeks[0].how === '엑셀' && m.weeks[0].by === '대표', '2 엑셀을 받으면 그 주차 13줄 기록 · 바뀐 것 0 (' + JSON.stringify(m.weeks) + ')');
// 칸 수정: 기사A 12/15 휴무, 기사B 12/16 노선 추가
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-15', value: '휴무', old: '212A' }, { row: D.B, date: '2026-12-16', value: '212A,213A', old: '213A' }]]);
let df = call('adm_schUpDiff', [tok]);
const fd = (date, id) => df.diffs.find((x) => x.date === date && x.id === id) || {};
t(df.diffs.length === 2, '3 칸을 바꾸면 바뀐 줄 2건 (' + df.diffs.map((x) => x.date + ' ' + x.id + ' ' + x.was + ' → ' + x.now).join(' / ') + ')');
t(fd('2026-12-15', 'adrv01').was === '출근 · 212A (D1,D2)' && fd('2026-12-15', 'adrv01').now === '휴무' && fd('2026-12-15', 'adrv01').work === false, '4 출근 → 휴무');
t(fd('2026-12-16', 'bdrv01').now === '출근 · 212A,213A (D1,D2)' && fd('2026-12-16', 'bdrv01').routes === '212A,213A' && fd('2026-12-16', 'bdrv01').name === '기사B', '5 노선이 늘어난 줄');
t(df.weeks[0].changed === 2 && df.diffs.every((x) => x.late === false), '6 주차 요약에 2건 · 마감 전');
// 원래대로 돌리면 사라짐
call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-16', value: '213A', old: '212A,213A' }]]);
df = call('adm_schUpDiff', [tok]);
t(df.diffs.length === 1 && df.diffs[0].id === 'adrv01', '7 칸을 원래대로 돌리면 그 줄은 사라짐');
// 품앗이 확정: 기사A 12/13 212A → 기사B (7일째라 서브아이디)
call('api_pmGive', [T.A, { date: '2026-12-13', codes: ['212A'], price: 1100 }]);
const JA = call('api_pmMine', [T.A, 'posted']).jobs[0].id;
call('api_pmApplyMany', [T.B, [JA], '']);
call('api_pmPick', [T.A, [call('api_pmMine', [T.A, 'posted']).jobs[0].apps[0].id]]);
df = call('adm_schUpDiff', [tok]);
t(fd('2026-12-13', 'adrv01').now === '휴무' && fd('2026-12-13', 'bsub01').now === '출근 · 212A (D1,D2)' && fd('2026-12-13', 'bsub01').was === '휴무', '8 품앗이 확정: 맡긴 기사 줄 휴무 · 받은 기사(서브아이디) 줄 출근 (' + df.diffs.map((x) => x.date.slice(5) + ' ' + x.id + ' ' + x.now).join(' / ') + ')');
t(fd('2026-12-13', 'bsub01').why === '품앗이', '9 참고 칸에 품앗이');
const L0 = call('adm_cpFixList', [tok]).list.length;
// 반영 확인 → 지금 표가 새 기준
m = upDone();
t(L0 > 0 && m.cpDone > 0 && call('adm_cpFixList', [tok]).list.length === 0, '9-1 「어드민에 반영함」을 누르면 품앗이 「쿠팡 어드민 수정」 목록도 같이 반영 완료 (' + L0 + '건 → 0)');
t(m.ok && m.diffs.length === 0 && m.log.length === 2 && m.log[0].how === '반영 확인', '10 「어드민에 반영함」 뒤에는 바뀐 것 0 · 기록 2개');
const sn = call('adm_schUpSnap', [tok, m.log[1].id]);
t(sn.ok && sn.rows.length === 13 && sn.rows[0].length === 6, '11 그때 올린 표 보기 (13줄)');
// 품앗이 [반영했어요] → 올린 뒤 바뀐 칸에서도 그 줄이 빠짐 (다른 줄은 그대로)
call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-17', value: '휴무', old: '213A' }]]);
mark('표 복사');
call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-19', value: '휴무', old: '213A' }]]);
call('api_pmGive', [T.A, { date: '2026-12-17', codes: ['212A'], price: 1100 }]);
{ const jb = call('api_pmMine', [T.A, 'posted']).jobs.find((x) => x.date === '2026-12-17'); call('api_pmApplyMany', [T.B, [jb.id], '']); call('api_pmPick', [T.A, [call('api_pmMine', [T.A, 'posted']).jobs.find((x) => x.date === '2026-12-17').apps[0].id]]); }
df = call('adm_schUpDiff', [tok]);
const n17 = df.diffs.filter((x) => x.date === '2026-12-17').length;
t(n17 === 2 && df.diffs.length === 3, '11-1 품앗이 확정 2줄 + 다른 칸 1줄 (' + df.diffs.map((x) => x.date.slice(5) + ' ' + x.id + ' ' + x.now).join(' / ') + ')');
const cf = call('adm_cpFixDone', [tok, 'all']);
df = call('adm_schUpDiff', [tok]);
t(cf.ok && cf.n > 0 && df.diffs.length === 1 && df.diffs[0].date === '2026-12-19' && df.log[0].how === '품앗이 반영', '11-2 품앗이 [반영했어요] → 그 품앗이 줄만 빠지고 다른 줄은 남음');
upDone();
// 다시 바뀜 → 날짜가 지나면 지난 날 줄은 빠짐
call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-14', value: '휴무', old: '212A' }, { row: D.A, date: '2026-12-18', value: '휴무', old: '212A' }]]);
df = call('adm_schUpDiff', [tok]);
t(df.diffs.length === 2, '12 다시 2건');
KDate.__setClock(() => Date.parse('2026-12-14T09:00:00+09:00'));
df = call('adm_schUpDiff', [tok]);
t(df.diffs.length === 1 && df.diffs[0].date === '2026-12-18', '13 오늘(12/14)까지의 줄은 빠지고 내일 뒤만');
KDate.__setClock(() => Date.parse('2026-12-17T11:00:00+09:00'));
df = call('adm_schUpDiff', [tok]);
t(df.diffs.length === 1 && df.diffs[0].late === true && df.pdd === '2026-12-19', '14 내일 줄인데 오전 10시 마감이 지났으면 「마감 지남」 표시');
KDate.__setClock(() => Date.parse('2026-12-20T09:00:00+09:00'));
df = call('adm_schUpDiff', [tok]);
t(df.has && df.diffs.length === 0 && df.weeks.length === 0, '15 그 주가 다 지나면 비교하지 않음');
// 기록 정리: 한 주에 최근 4개만
KDate.__setClock(() => Date.parse('2026-12-01T09:00:00+09:00'));
for (let i = 0; i < 5; i++) { KDate.__setClock(() => Date.parse('2026-12-01T09:0' + i + ':00+09:00') + 60000); mark('표 복사'); }
t(J("readAll_(SH.UPSNAP).length") === 4, '16 한 주에 최근 4개만 남김');
// 2주차 탭에서 받아도 (표는 앞 주부터 4주로 만든 것) 방금 받은 표와 지금 표가 같아야 함
{ const up = call('adm_schUploadTable', [tok, '2026-12-06', '4w']), ds = up.dates.slice(7, 14);
  const rows = up.weeks[1].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]);
  const m2 = call('adm_schUpMark', [tok, { how: '엑셀', week: ds[0], target: ds[0] > up.target ? ds[0] : up.target, to: ds[6], rows }]);
  t(ds[0] === '2026-12-13' && rows.length > 0 && m2.ok && m2.diffs.length === 0, '16-1 2주차 탭에서 받은 직후에도 바뀐 줄 0 (' + rows.length + '줄)'); }
// 두 주를 올린 상태: 주마다 따로 견줌 (거짓 변경 없음)
{ const wk2 = ['2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26'];
  call('adm_schSave', [tok, wk2.map((d) => ({ row: D.A, date: d, value: '212A', old: '' }))]);
  const up = call('adm_schUploadTable', [tok, '2026-12-13', '4w']);
  [0, 1].forEach((i) => { const ds = up.dates.slice(i * 7, i * 7 + 7), rows = up.weeks[i].filter((r) => r[4] && r[4] !== '미입차' && r[5] === '출근').map((r) => [r[0], r[2], r[4], r[6], r[7], r[10]]); call('adm_schUpMark', [tok, { how: '엑셀', week: ds[0], target: ds[0] > up.target ? ds[0] : up.target, to: ds[6], rows }]); });
  let d2 = call('adm_schUpDiff', [tok]);
  t(d2.weeks.length === 2 && d2.diffs.length === 0, '16-2 두 주를 올린 직후 바뀐 줄 0 (주 ' + d2.weeks.length + '개)');
  const c16 = J("schRead_(parseYmd_('2026-12-13'), parseYmd_('2026-12-19')).cells['" + D.A + "']['2026-12-16']");
  call('adm_schSave', [tok, [{ row: D.A, date: '2026-12-22', value: '휴무', old: '212A' }, { row: D.A, date: '2026-12-16', value: c16 === '휴무' ? '212A' : '휴무', old: c16 }]]);
  d2 = call('adm_schUpDiff', [tok]);
  t(d2.diffs.length === 2 && d2.diffs[0].date === '2026-12-16' && d2.diffs[1].date === '2026-12-22' && d2.weeks.map((w) => w.changed).join() === '1,1', '16-3 주마다 1줄씩 (' + d2.diffs.map((x) => x.date.slice(5) + ' ' + x.id + ' ' + x.now).join(' / ') + ')'); }
// 잘못된 값 · 권한
t(!call('adm_schUpMark', [tok, { how: '엑셀', week: '2026-12-14', target: '2026-12-14', to: '2026-12-19', rows: [] }]).ok, '17 주 시작이 일요일이 아니면 거절');
t(!call('adm_schUpDiff', ['x']).ok && !call('adm_schUpMark', ['x', {}]).ok && !call('adm_schUpSnap', ['x', 'a']).ok, '18 로그인 없이는 안 됨');
// 화면
const AD = require('fs').readFileSync(path.join(SRC, 'Admin.html'), 'utf8'), CG = require('fs').readFileSync(path.join(SRC, 'Code.gs'), 'utf8');
t(/id="sUpDiff"/.test(AD) && /try \{ upDiffLoad\(\); \}/.test(AD) && /if \(st === 'ok'\) \{ try \{ upDiffSoon\(\); \}/.test(AD), '19 기사스케줄: 띠 자리 · 스케줄을 불러올 때 · 칸 저장이 끝날 때 다시 견줌');
t(/if \(wk\) upMark\('표 복사', tab0\)/.test(AD) && /upMark\('엑셀', upTab\); \/\/ \(S420\)/.test(AD), '20 [이 표 복사] · [쿠팡 업로드 엑셀] 을 누르면 기록');
t(/data-up="chg"/.test(AD) && /data-up="log"/.test(AD) && /if \(upTab === 'chg'\) return upDiffCopy\(\)/.test(AD) && /if \(upTab === 'chg'\) return upDiffXlsx\(\)/.test(AD), '21 업로드 창: 「올린 뒤 바뀜」 · 「올린 기록」 탭 · 바뀐 줄만 복사 / 엑셀');
t(/updActEnd\(true\); if \(!r \|\| !r\.ok\) \{ d\.disabled = false;/.test(AD) && /function loadCpFix\(force\) \{ return upDiffLoad\(force\); \}/.test(AD), '22 품앗이 [반영했어요] ↔ [어드민에 반영함] 서로 새로 고침 (S782: 합친 목록 하나를 다시 받음)');
{ const a0 = AD.indexOf('  function upDiffCpRows(asText, L0) {'), a1 = AD.indexOf('  function upDiffCopy() {');
  const f = new Function('UPSD', AD.slice(a0, a1) + '; return upDiffCpRows;')({ r: { cpVendor: '러너/R', cpBizNo: '111-22-33333', diffs: [{ date: '2026-12-15', camp: '군포1', id: 'adrv01', name: '기사A', work: false, rots: '', routes: '' }, { date: '2026-12-16', camp: '군포1', id: 'bdrv01', name: '기사B(대타)', work: true, rots: 'D1,D2', routes: '212A,213A' }, { date: '2026-12-02', camp: '군포1', id: 'x', name: 'X', work: true, rots: 'D1', routes: '1A', late: true }] } });
  const rr = f(true);
  t(rr.length === 2 && rr[0].join('|') === '2026-12-15|러너/R|1112233333|군포1|WAVE1|기사A|adrv01|휴무||' && rr[1].join('|') === '2026-12-16|러너/R|1112233333|군포1|WAVE1|기사B|bdrv01|출근|D1,D2|212A,213A' && f(false)[0][0] instanceof Date, '23 바뀐 줄 → 쿠팡 양식 10열 (없어진 줄은 휴무 줄 · 마감 지난 날은 뺌)'); }
t(/'adm_schUploadTable', 'adm_schUpDiff', 'adm_schUpSnap',/.test(CG) && /'upload_snaps', 'price_nego'/.test(CG), '24 읽기 전용 함수 등록 · 기록 탭은 처음 쓸 때 만듦');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
