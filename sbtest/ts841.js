// (S841) 기사앱 스케줄 공개 기간: 이번 달 + (공개일 16일부터) 다음 달까지만 · 그 뒤 달은 서버가 칸을 안 보냄 · 설정 › 기사앱
//  사용: node sbtest/ts841.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
let bad = 0; const ok = (c, m) => { if (c) console.log('OK   ' + m); else { bad++; console.log('FAIL ' + m); } };
const clock = (iso) => KDate.__setClock(() => Date.parse(iso + 'T10:00:00+09:00'));
clock('2026-12-10');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const CAMP = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }]));
call('adm_createDriver', [tok, { name: '기사갑', loginId: 'drva01', driverType: '고정', phone: '010-4000-2003', schCampId: CAMP, baseRoute: '212A' }]);
call('adm_createDriver', [tok, { name: '기사을', loginId: 'drvb01', driverType: '고정', phone: '010-4000-2004', schCampId: CAMP, baseRoute: '212B' }]);
call('adm_createDriver', [tok, { name: '직원갑', loginId: 'staffa01', driverType: '고정', phone: '010-4000-2001', schCampId: CAMP, baseRoute: '212B', title: '관리자' }]);
const id = (n) => J("readAll_(SH.DRIVERS).filter(function(d){return d.name==='" + n + "';})[0].id");
const A = id('기사갑'), B = id('기사을'), ST = id('직원갑');
const tk = (i) => ev("createSession_('" + i + "', true).token");
const ta = tk(A), tst = tk(ST);
// 칸: 12월 · 1월 · 2월 · 3월
const days = ['2026-12-20', '2027-01-05', '2027-01-26', '2027-02-03', '2027-03-03'];
const ch = [];
days.forEach((d) => { ch.push({ row: A, date: d, value: '출근', old: '' }); ch.push({ row: B, date: d, value: '출근', old: '' }); ch.push({ row: ST, date: d, value: '출근', old: '' }); });
const sv = call('adm_schSave', [tok, ch]);
ok(sv && sv.ok !== false, '0 칸 저장 (' + (sv && sv.msg || 'ok') + ')');
call('adm_schIssueSave', [tok, { driverId: A, date: '2027-02-03', kind: '지시', reason: '2월 지시 비밀' }]);

// 1 규칙 (기본: 켬 · 16일 · 전 0 · 후 1 · 직함자 예외)
const C = J('schOpenCfg_(true)');
ok(C.on === true && C.day === 16 && C.before === 0 && C.after === 1 && C.staff === false, '1 기본값 (' + JSON.stringify(C) + ')');
const L = J("[schOpenLast_(false,'2026-12-10'), schOpenLast_(false,'2026-12-15'), schOpenLast_(false,'2026-12-16'), schOpenLast_(false,'2026-12-31'), schOpenLast_(true,'2026-12-10'), schOpenLast_(false,'2027-01-16'), schOpenLast_(false,'2027-02-01')]");
ok(JSON.stringify(L) === JSON.stringify(['2026-12-31', '2026-12-31', '2027-01-31', '2027-01-31', '', '2027-02-28', '2027-02-28']), '2 보이는 마지막 날: 15일까지 이번 달 · 16일부터 다음 달 · 연말 넘김 · 2월 말일 · 직함자 제한 없음 (' + L.join(',') + ')');
const N = J("[schOpenNext_('2026-12-10'), schOpenNext_('2026-12-20')]");
ok(N[0].on === '2026-12-16' && N[0].month === '2027-01' && N[1].on === '2027-01-16' && N[1].month === '2027-02', '3 다음에 열리는 날 (' + JSON.stringify(N) + ')');

// 4 내 달력: 1월 (12/10 → 잠김) · 서버가 칸 · 지시를 안 보냄 · lock
clock('2026-12-10');
let r = call('api_mySchedule', [ta, '2027-01']);
ok(r.ok && r.lock && r.lock.from === '2027-01-01' && r.lock.openOn === '2026-12-16' && !Object.keys(r.cells || {}).length, '4 12/10 에 1월: 잠김 · 칸 없음 · 12/16부터 (' + JSON.stringify(r.lock) + ' cells=' + Object.keys(r.cells || {}).length + ')');
ok(!JSON.stringify(r).includes('2027-01-05') || r.dates.includes('2027-01-05'), '4b 날짜 줄 말고는 1월 날짜 열쇠 없음');
const leak = (o) => { const x = Object.assign({}, o); delete x.dates; delete x.holidays; delete x.lock; delete x.today; delete x.month; delete x.pumasi; delete x.pmDone; return JSON.stringify(x); };
ok(!/2027-01-\d\d"\s*:/.test(leak(r)), '4c 1월 날짜를 열쇠로 한 값이 없음');
r = call('api_mySchedule', [ta, '2026-12']);
ok(r.ok && !r.lock && r.cells['2026-12-20'], '5 이번 달은 그대로 보임');
r = call('api_mySchedule', [ta, '2026-06']);
ok(r.ok && !r.lock, '6 지난 달은 그대로 (12개월)');
// 7 16일부터 1월 열림 · 2월은 잠김 (지시사항도 없음)
clock('2026-12-16');
r = call('api_mySchedule', [ta, '2027-01']);
ok(r.ok && !r.lock && r.cells['2027-01-05'] === '출근', '7 12/16 에 1월 열림');
r = call('api_mySchedule', [ta, '2027-02']);
ok(r.ok && r.lock && !Object.keys(r.cells || {}).length && !JSON.stringify(r).includes('2월 지시 비밀') && r.lock.openOn === '2027-01-16', '8 2월 잠김 · 지시사항도 안 보냄 · 1/16부터 안내 (' + JSON.stringify(r.lock) + ')');
// 9 캠프 전체도 같음
r = call('api_campSchedule', [ta, '2027-02']);
ok(r.ok && r.lock && r.drivers.every((x) => !Object.keys(x.cells || {}).length), '9 캠프 전체 2월: 동료 칸도 안 보냄');
r = call('api_campSchedule', [ta, '2027-01']);
ok(r.ok && !r.lock && r.drivers.some((x) => x.cells && x.cells['2027-01-05']), '10 캠프 전체 1월 보임');
// 11 직함자는 예외 (기본) → 3월도 보임 · 설정으로 직함자도 제한
r = call('api_mySchedule', [tst, '2027-03']);
ok(r.ok && !r.lock && r.cells['2027-03-03'], '11 직함자는 3월도 보임');
ev("appSetPut_('schOpen', JSON.stringify({ on: true, day: 16, before: 0, after: 1, staff: true, msg: '아직 미정' })); _schOp = null; 1");
r = call('api_mySchedule', [tst, '2027-03']);
ok(r.ok && r.lock && r.lock.msg === '아직 미정' && !Object.keys(r.cells || {}).length, '12 직함자도 제한 켜면 잠김 · 문구 바뀜');
// 13 끄면 예전처럼
ev("appSetPut_('schOpen', JSON.stringify({ on: false, day: 16, before: 0, after: 1, staff: false, msg: '' })); _schOp = null; 1");
r = call('api_mySchedule', [ta, '2027-03']);
ok(r.ok && !r.lock && r.cells['2027-03-03'], '13 끄면 3월도 보임');
// 14 2주 보기가 잠긴 달을 걸치는 경우 (공개일 28일 · 1/27 수 → 1/24~2/6): 2월 날만 지움
ev("appSetPut_('schOpen', JSON.stringify({ on: true, day: 28, before: 0, after: 1, staff: false, msg: '' })); _schOp = null; 1");
clock('2027-01-27');
const ta2 = tk(A), tok2 = fresh().__sbLogin('boss', true).token;
r = call('api_mySchedule', [ta2]);
ok(r.ok && r.lock && r.lock.from === '2027-02-01' && r.cells['2027-01-26'] === '출근' && !r.cells['2027-02-03'] && r.dates.includes('2027-02-03') && r.lock.openOn === '2027-01-28', '14 2주 보기: 1월 칸은 보이고 2월 날만 미정 (' + JSON.stringify(r.lock) + ')');
// 15 품앗이 맡기기: 잠긴 날은 못 맡김 · 맡길 날 목록에도 안 나옴
const q = call('api_pmQuick', [ta2]);
ok(q.ok && q.until <= '2027-01-31' && !(q.days || []).some((d) => d.date > '2027-01-31'), '15 품앗이 맡길 날: 1월까지만 (' + q.until + ')');
const g = call('api_pmGive', [ta2, { date: '2027-02-03', codes: ['212A'], time: '07:00' }]);
ok(g && g.ok === false && /미정/.test(g.msg || ''), '16 잠긴 날 품앗이 맡기기 막음 (' + (g && g.msg) + ')');
// 17 검증
const chk = J("(function(){ var t = function(v){ try { schOpenCheck_(v); return 'p'; } catch (e) { return 'f'; } }; var G = { on: true, day: 16, before: 0, after: 1, staff: false, msg: 'x' }, M = function(p){ return Object.assign({}, G, p); }; return [t(G), t(M({ day: 0 })), t(M({ day: 29 })), t(M({ day: 3.5 })), t(M({ before: 3 })), t(M({ after: 4 })), t(M({ before: 2, after: 1 })), t(M({ on: 'y' })), t(M({ msg: new Array(62).join('가') })), t(null)].join(''); })()");
ok(chk === 'pfffffffff', '17 저장 전 검증 (' + chk + ')');
// 18 관리자 저장 · 읽기
const s1 = call('adm_appCfgSet', [tok2, { schOpen: { on: true, day: 16, before: 0, after: 1, staff: false, msg: '아직 스케줄 미정입니다.' } }]);
const g1 = call('adm_appCfg', [tok2]);
ok(s1.ok && s1.schOpen && s1.schOpen.day === 16 && g1.ok && g1.schOpen && g1.schOpenNow && g1.schOpenNow.last === '2027-02-28', '18 관리자 저장 · 읽기 · 미리 보기 (' + JSON.stringify(g1.schOpenNow) + ')');
const s2 = call('adm_appCfgSet', [tok2, { schOpen: { on: true, day: 40, before: 0, after: 1, staff: false, msg: '' } }]);
ok(s2.ok === false, '19 잘못된 값은 저장 안 됨');
// 20 이상한 값이 저장돼 있으면 기본값
ev("appSetPut_('schOpen', '깨진'); _schOp = null; 1");
const C2 = J('schOpenCfg_(true)');
ok(C2.on && C2.after === 0 && C2.before === 0, '20 깨진 값 → 가장 좁게 (이번 달까지) (S841-2) ' + JSON.stringify(C2));
ev("appSetPut_('schOpen', ''); _schOp = null; 1");
ok(J('schOpenCfg_(true)').after === 1, '20b 값이 없으면 기본값');
ev("appSetPut_('schOpen', JSON.stringify({ day: 99 })); _schOp = null; 1");
const C3 = J('schOpenCfg_(true)');
ok(C3.after === 0 && C3.staff === true, '20c (S841-3) 검증에 안 맞는 저장 값 → 가장 좁게 · 직함자도 ' + JSON.stringify(C3));
ev("appSetPut_('schOpen', ''); _schOp = null; 1");
// (S841-2) Codex 검토 고침
const X = J(`(function(){ var r = {};
  var o = { ok: true, today: '이상한날', dates: ['2099-01-01'], cells: { '2099-01-01': '출근' } }; schOpenCut_(o, false); r.c1 = [Object.keys(o.cells).length, !!o.lock];
  var oa = schOpenLast_; schOpenLast_ = function () { throw new Error('x'); }; var o2 = { ok: true, today: todayText_(), dates: ['2099-01-01'], cells: { '2099-01-01': '출근' } }; schOpenCut_(o2, false); r.c1b = Object.keys(o2.cells).length; r.lk = schOpenLocked_('2099-01-01', false); schOpenLast_ = oa;
  var t = function (v) { try { schOpenCheck_(v); return 'p'; } catch (e) { return 'f'; } }; r.m2 = [t({ on: true, day: 16, before: 0, after: 2, staff: false, msg: '' }), t({ on: true, day: 1, before: 0, after: 2, staff: false, msg: '' }), t({ on: true, day: 16, before: 1, after: 2, staff: false, msg: '' })].join('');
  var o3 = { ok: true, today: '2026-12-10', dates: ['2026-12-10'], cells: {}, list: [{ date: '2027-01-05', v: 'x' }, { date: '2026-12-11', v: 'y' }], routeChanges: [{ date: '2027-01-05' }] }; schOpenCut_(o3, false); r.m3 = [o3.list.length, o3.routeChanges.length, !!o3.lock];
  appSetPut_('schOpen', JSON.stringify({ on: true, day: 16, before: 0, after: 0, staff: false, msg: '' })); _schOp = null; r.m6 = [schOpenNext_('2026-12-15'), schOpenNext_('2026-12-20')];
  appSetPut_('schOpen', JSON.stringify({ on: true, day: 16, before: 1, after: 2, staff: false, msg: '' })); _schOp = null; r.m6b = [schOpenNext_('2026-12-15'), schOpenNext_('2026-12-20')];
  appSetPut_('schOpen', ''); _schOp = null; return r; })()`);
ok(X.c1[0] === 0 && X.c1b === 0 && X.lk === true, '23 계산이 안 되면 다 보내지 않음 · 잠긴 쪽 (' + JSON.stringify([X.c1, X.c1b, X.lk]) + ')');
ok(X.m2 === 'fpp', '24 다음 달 1일에 다시 잠기는 설정은 저장 안 됨 (' + X.m2 + ')');
ok(X.m3[0] === 1 && X.m3[1] === 0 && X.m3[2] === false, '25 배열 { date } 항목 · 잠긴 날 없는 달의 노선 변경 예약도 지움 (' + JSON.stringify(X.m3) + ')');
ok(X.m6[0].on === '2027-01-01' && X.m6[1].on === '2027-01-01' && X.m6b[0].on === '2026-12-16' && X.m6b[0].month === '2027-02' && X.m6b[1].on === '2027-01-16', '26 다음 공개일 (전후 같아도 1일) ' + JSON.stringify([X.m6, X.m6b]));
// 21 화면: 기사앱 · 관리자
const I = fs.readFileSync(path.join(SRC, 'Index.html'), 'utf8'), AD = fs.readFileSync(path.join(SRC, 'Admin.html'), 'utf8');
ok(/function schLockCard\(/.test(I) && /schLockAll\(r\)\) \{ \$\('#scBody'\)\.innerHTML = rcNote\(r\) \+ schLockCard\(r, false\)/.test(I) && /schLockCard\(r, true\)/.test(I) && /if \(schLockDay\(r, d\)\)/.test(I), '21 기사앱: 달력 · 캠프 전체 · 2주 보기 잠김 표시');
ok(/function cfgSchOpHtml\(/.test(AD) && /cfgSchAlHtml\(r\) \+ cfgSchOpHtml\(r\)/.test(AD) && /schOpen: v/.test(AD), '22 관리자: 설정 › 기사앱 칸');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과');
process.exitCode = bad ? 1 : 0;
