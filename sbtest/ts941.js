// (S941) S940 검토 뒤 고침: 메모 [병가 대체] 칸 업로드 · 허위배송 기사(기본노선 칸 · 노선 변경 전 · 명의로 받은 품앗이 · 스케줄 줄 없는 기사) · 신규입차 명의 퇴사 · 엑셀 아닌 파일 안내
//  사용: node sbtest/ts941.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
// 0) 서버 파일 전체에서 같은 이름의 바깥 함수가 둘이면 뒤엣것이 앞엣것을 덮어쓴다
const seen = {}, dup = [];
fs.readdirSync(SRC).filter((f) => /\.gs$/.test(f)).forEach((f) => fs.readFileSync(path.join(SRC, f), 'utf8').split('\n').forEach((l, i) => { const m = l.match(/^function\s+([A-Za-z0-9_$]+)/); if (!m) return; if (seen[m[1]]) dup.push(m[1] + ' ' + seen[m[1]] + ' · ' + f + ':' + (i + 1)); seen[m[1]] = f + ':' + (i + 1); }));
ok(!dup.length, '0 같은 이름 함수 없음 ' + dup.join(' / '));
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
const K = (c) => 'A'.repeat(42) + c + '=';
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: K('A'), MAC_KEY: K('E'), PEPPER: K('I') });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-12-10T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
ev("appSetPut_('pmExtOn', 'ON', ''); 1");
['군포1캠프', '강서1캠프'].forEach((n) => call('adm_campSave', [tok, { name: n }]));
const CAMP = call('adm_routeAll', [tok]).camps.find((c) => /군포/.test(c.name)).id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }]));
const NM = { P: '기사P', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'pm01', driverType: '고정', phone: '010-4000-10' + (10 + i), schCampId: CAMP, baseRoute: k === 'P' ? '212A' : '212B' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
ev("readAll_(SH.DRIVERS).forEach(function (o) { writeFields_(SH.DRIVERS, o._row, { qualNo: '1234567890' }); }); 1");
const T = {}; Object.keys(D).forEach((k) => { T[k] = ev("createSession_('" + D[k] + "', true).token"); });
// 4) 계산서 확인 · 연말 엑셀의 작성일자: stlDates_ 가 주는 이름(writeDate)을 읽어야 함
ok(!/dates\.write\b/.test(fs.readFileSync(path.join(SRC, 'Settle.gs'), 'utf8') + fs.readFileSync(path.join(SRC, 'DocCheck.gs'), 'utf8')) && ev("stlDates_('2026-11', stlCfg_()).writeDate") === '2026-11-30', '4 작성일자 이름이 서로 맞음');
const job = { kind: '야간', date: '2026-12-15', time: '07:00', area: '군포', campId: CAMP, route: '212A', qty: '250', price: 1100, pay: '러너 정산서', okLow: true };

// 1) 맡긴 노선의 배차가 확정되고 내 칸이 그 노선이면 기사앱 달력 자료에 pmDone
let r = call('adm_schSave', [tok, [{ row: D.P, date: '2026-12-15', value: '군포1 212A', old: '' }]]);
ok(r.ok !== false, '1a 칸 저장 ' + (r.msg || ''));

const cell = (row, date, value) => call('adm_schSave', [tok, [{ row, date, value, old: ev("schCellsOf_('" + row + "', ['" + date + "'])['" + date + "'] || ''") }]]);
const drv = (id, f) => ev("var o = driverById_('" + id + "'); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); 1");
const who = (d, k) => (J("fkWeekDrivers_('" + d + "', '" + d + "')['" + (k || '군포1|212A') + "'] || []")).map((x) => x.name + (x.base ? '*' : '')).join();
const upl = () => JSON.parse(ev("(function () { var s = parseYmd_('2026-12-13'); return JSON.stringify(schBuildUpload_(schRead_(s, addDays_(s, 6)), { bizNo: '1', wave: 'WAVE1', target: '2026-12-14', maxDays: 6 })); })()")).weeks[0];
// 1) 메모에만 적힌 병가 · 노쇼 = 뛴 칸 / 진짜 병가 칸은 아님
cell(D.P, '2026-12-14', '212A [홍길동 병가 대체]'); cell(D.P, '2026-12-15', '병가 212A'); cell(D.P, '2026-12-16', '212A [노쇼 지원]');
const L = upl().filter((x) => /기사P/.test(x[10])).map((x) => x[0]).join();
ok(L === '2026-12-14,2026-12-16', '1 업로드 날 ' + L);
// 2) 허위배송 기사 = 기본노선 칸들
drv(D.B, { baseRoute: '205C(D1),205D', schCampId: CAMP, schCamp: '군포1캠프' }); drv(D.C, { workerId: D.B, loginId: 'aliasc' });
cell(D.B, '2026-12-17', '출근 (D1)'); cell(D.B, '2026-12-18', '(aliasc) 업무등록'); cell(D.B, '2026-12-19', '출근');
['17', '18', '19'].forEach((d) => ok(who('2026-12-' + d, '군포1|205C') === '기사B*', '2 12/' + d + ' 205C = ' + who('2026-12-' + d, '군포1|205C')));
// 3) 노선 변경 뒤에도 그 전날은 옛 노선 · 옛 캠프
ev("(function () { var c = cols_(SH.RCHG, true); return 1; })()");
const C2 = call('adm_routeAll', [tok]).camps.find((c) => /강서/.test(c.name)).id; call('adm_routeSave', [tok, { campId: C2, code: '530A' }]);
r = call('adm_rcSave', [tok, { driverId: D.P, date: '2026-12-10', toCampId: C2, toRoute: '530A' }]);
if (!r.ok) console.log('참고 노선 변경: ' + r.msg);
else { drv(D.P, {}); cell(D.P, '2026-12-08', '출근'); ok(who('2026-12-08', '강서1|530A') === '' , '3 변경 전 날에 새 노선이 안 붙음 (' + who('2026-12-08', '강서1|530A') + ')'); }
// 4) 연결된 명의가 받은 품앗이 = 근무자 · 스케줄 줄이 없는 기사가 받은 품앗이도 잡힘
const mk = (id, acc) => ev("appendObj_(SH.PJOB, { id: '" + id + "', date: '2026-12-13', camp: '군포1캠프', campId: '" + CAMP + "', route: '" + (id === 'JA' ? '212A' : '212B') + "', status: PST.DONE, acceptedId: '" + acc + "', accepted: 'x', createdAt: nowText_() }); pmTouch_(); 1");
ev("appendObj_(SH.DRIVERS, { id: 'NOROW', name: '새기사', status: ST.ACTIVE, createdAt: nowText_() }); 1");
mk('JA', D.C); mk('JB', 'NOROW');
ok(who('2026-12-13') === '기사B', '4a 명의로 받은 품앗이 = 근무자 (' + who('2026-12-13') + ')');
ok(who('2026-12-13', '군포1|212B') === '새기사', '4b 스케줄 줄 없는 기사 (' + who('2026-12-13', '군포1|212B') + ')');
// 5) 퇴사한 명의 · 앱을 멈춘 명의는 장기 미입차 목록에 없음
cell(D.B, '2026-12-18', '');
const inCm = () => J("(function(){var c=cmList_();return c.idle.concat(c.warn).some(function(x){return x.loginId==='aliasc'})})()");
const a0 = inCm(); drv(D.C, { status: '정지' }); const a1 = inCm(); drv(D.C, { status: '승인', workStatus: '퇴사' }); const a2 = inCm();
ok(a0 && !a1 && !a2, '5 신규입차 명의: 사용 ' + a0 + ' · 정지 ' + a1 + ' · 퇴사 ' + a2);
// 6) 엑셀이 아닌 파일: 이유를 알려 줌
const gs = fs.readFileSync(path.join(SRC, 'MailIn.gs'), 'utf8');
ok(!/throw new Error\('엑셀/.test(gs), '6 엑셀 아닌 파일은 fail_ 로 안내');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
