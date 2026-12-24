// (S942) 정산 금액 못 읽는 글자 막기 · 통장 이름 바꾼 뒤 끝낸 이체 · 메모 칸([병가 대체] · [지원]) · 4줄 노쇼 · 품앗이 고치기 겹침 · 명의 상태 · 저장은 다시 안 보냄
//  사용: node sbtest/ts942.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs'), vm = require('vm');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src'), rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
const K = (c) => 'A'.repeat(42) + c + '=';
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: K('A'), MAC_KEY: K('E'), PEPPER: K('I') });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src), J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
KDate.__setClock(() => Date.parse('2026-12-10T10:00:00+09:00'));
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
['군포1캠프', '강서1캠프'].forEach((n) => call('adm_campSave', [tok, { name: n }]));
const camps = call('adm_routeAll', [tok]).camps, CAMP = camps.find((c) => /군포/.test(c.name)).id, C2 = camps.find((c) => /강서/.test(c.name)).id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: CAMP, code: r }])); call('adm_routeSave', [tok, { campId: C2, code: '527B' }]);
const NM = { P: '기사P', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'pm01', driverType: '고정', phone: '010-4000-10' + (10 + i), schCampId: CAMP, baseRoute: k === 'P' ? '212A' : '212B' }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
const drv = (id, f) => ev("var o = driverById_('" + id + "'); writeFields_(SH.DRIVERS, o._row, " + JSON.stringify(f) + "); forgetDriver_(o); 1");
Object.values(D).forEach((id) => drv(id, { qualNo: '1234567890' }));
let r;

// 1) 정산 표 금액
const adj = (amt) => call('adm_stlTableSave', [tok, 'banktx', '2026-12', [{ date: '2026-12-01', kind: '입금', to: call('adm_stlTable', [tok, 'banks', '2026-12']).rows[0].name, amt }], undefined]);
['5만', '30만원', '1.000.000', '백만원'].forEach((v) => { r = adj(v); ok(!r.ok && /숫자로/.test(r.msg || ''), '1 「' + v + '」 막음: ' + (r.msg || 'OK')); });
['50,000원', '₩ 50000', '-', '10%', '+30', '1234.5', ''].forEach((v) => ok(ev("stlNumOk_('" + v + "')") === true, '1 「' + v + '」 읽음'));
r = adj('50,000원'); ok(r.ok, '1 50,000원 저장 ' + (r.msg || ''));
ok(/stlNumOk_\(r\[k\]\)/.test(rd('Payroll.gs')), '1 급여 저장도 같은 검사');

// 2) 통장 이름 → 줄 이름 속 통장
ev("stlAppend_('stl_fund', [{ month: '2026-11', item: '가불금 상환 → 옛통장', amt: '1000', done: 'Y', date: '2026-12-01', bank: '옛통장', plan: '1000' }, { month: '2026-11', item: '인건비', amt: '5', done: 'Y', bank: '다른통장', plan: '5' }]); stlBankRename_({ '옛통장': '새통장' }); 1");
r = J("stlRead_('stl_fund').map(function (x) { return x.item + '|' + x.bank; })"); ok(r.join() === '가불금 상환 → 새통장|새통장,인건비|다른통장', '2 ' + r.join());

// 3) 메모 규칙: 서버 = 관리자 화면 = 기사앱
const lift = (html, a, b) => { const i = html.indexOf(a); return html.slice(i, html.indexOf(b, i)); };
const adm = rd('Admin.html'), idx = rd('Index.html');
const AC = vm.runInNewContext('(function () {' + lift(adm, 'const SchedCalc =', '\n  })();') + '\n  })(); return SchedCalc; })()', {});
const IW = vm.runInNewContext('(function () {' + lift(idx, 'const schMemoCut =', '\n') + '\n' + lift(idx, 'const schCellIds =', '/** 노선 없이') + '\n return schWork; })()', {});
const T = { '212A [홍길동 병가 대체]': 1, '[노쇼 대신] 212A': 1, '212A [휴무 지원]': 1, '출근 [휴가 대체]': 1, '212A [노쇼]': 0, '212A [병가]': 0, '병가 [대체 기사P]': 0, '[병가 대체]': 0, '병가 212A': 0, '(sub01) 업무등록 [병가 대체]': 1, '(etc99) 업무등록 [병가 대체]': 0, '212A [용차]': 0, '[지원] 강서1 527B': 1 };
Object.keys(T).forEach((v) => { const a = ev('schWorkDay_(' + JSON.stringify(v) + ", ['sub01'])"), b = AC.isWorkDay(v, ['sub01']), c = IW(v, ['sub01']); ok(a === !!T[v] && a === b && b === c, '3 ' + v + ' = ' + [a, b, c].join('/')); });
const parts = ['출근', '212A', '(sub01) 업무등록', '[병가 대체]', '[노쇼]', '[용차]', '[휴무 지원]', '병가', '강서1 527B', '(D1,D2)', '노쇼', '추가업무등록', '휴무', '[미입차 대신 기사P]', '변경'];
let diff = 0, seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const vs = Array.from({ length: 4000 }, () => Array.from({ length: 1 + rnd(4) }, () => parts[rnd(parts.length)]).join(rnd(4) ? ' ' : '\n'));
const sv = J(JSON.stringify(vs) + ".map(function (v) { return schWorkDay_(v, ['sub01']) ? 1 : 0; })"); vs.forEach((v, i) => { if (!!sv[i] !== AC.isWorkDay(v, ['sub01']) || !!sv[i] !== IW(v, ['sub01'])) diff++; }); ok(!diff, '3 근무일 판정 셋이 같음 (무작위 4000칸, 다름 ' + diff + ')');

// 4) 업로드
const cell = (row, date, value) => { const x = call('adm_schSave', [tok, [{ row, date, value, old: ev("schCellsOf_('" + row + "', ['" + date + "'])['" + date + "'] || ''") }]]); if (x.ok === false) console.log('참고 ' + x.msg); };
const upl = () => JSON.parse(ev("(function () { var s = parseYmd_('2026-12-13'); return JSON.stringify(schBuildUpload_(schRead_(s, addDays_(s, 6)), { bizNo: '1', wave: 'WAVE1', target: '2026-12-14', maxDays: 6 })); })()")).weeks[0].map((x) => [x[0], x[2], x[4], x[7]].join(' '));
cell(D.P, '2026-12-14', '212A 업무등록 [병가 대체]'); cell(D.P, '2026-12-15', '212A\nsub01\n업무등록\n노쇼'); cell(D.P, '2026-12-16', '[지원] 강서1 527B'); cell(D.P, '2026-12-17', '212A\nsub01\n업무등록'); cell(D.P, '2026-12-18', '212A [노쇼]');
let L = upl().filter((x) => /212A|527B/.test(x)); const has = (re) => L.some((x) => re.test(x));
ok(has(/^2026-12-14 군포1 ppm01 212A/), '4 업무등록 + 메모'); ok(!has(/^2026-12-15 .*212A/) || !has(/^2026-12-15 .*sub01/), '4 4줄 노쇼는 안 올림'); ok(has(/^2026-12-16 강서1 ppm01 527B/), '4 메모가 앞에 있어도 강서1'); ok(has(/^2026-12-17 군포1 sub01 212A/), '4 3줄 업무등록은 그대로'); ok(!has(/^2026-12-18 .*ppm01/), '4 [노쇼] 만 적힌 칸은 안 올림');
if (bad) console.log(L.join('\n'));
const rows = [{ key: 'P', camp: '군포1', name: 'P', baseRoute: '212A', type: '고정', subs: [], cells: ['212A 업무등록 [병가 대체]', '212A\nsub01\n업무등록\n노쇼', '[지원] 강서1 527B'] }, { key: 'Q', camp: '강서1', name: 'Q', baseRoute: '527B', type: '고정', subs: [], cells: ['출근', '출근', '휴무'] }];
r = AC.compute(rows, { 군포1: ['D1', 'D2'], 강서1: ['D1', 'D2'] }, 3, []); ok(JSON.stringify(r.missing) === '[[],["군포1 212A"],["군포1 212A"]]', '4 화면 미입차 ' + JSON.stringify(r.missing));

// 5) 품앗이 고치기 겹침
const Tk = ev("createSession_('" + D.P + "', true).token"), job = { kind: '야간', date: '2026-12-21', campId: CAMP, route: '212A', price: 1100, okLow: true, okUrg: 0 };
const j1 = call('api_pmSave', [Tk, job]), j2 = call('api_pmSave', [Tk, Object.assign({}, job, { date: '2026-12-22' })]); ok(j1.ok && j2.ok, '5 두 건 올림 ' + (j1.msg || '') + (j2.msg || ''));
r = call('api_pmSave', [Tk, Object.assign({}, job, { id: j2.id })]); ok(!r.ok && /이미 품앗이로/.test(r.msg || ''), '5 같은 날로 옮기기 막음: ' + (r.msg || 'OK'));
r = call('api_pmSave', [Tk, Object.assign({}, job, { id: j2.id, date: '2026-12-22', price: 1150 })]); ok(r.ok || !/이미 품앗이로/.test(r.msg), '5 같은 날 그대로 고치기는 겹침이 아님 ' + (r.msg || ''));
call('api_pmClose', [Tk, j1.id, 'cancel']); r = call('api_pmSave', [Tk, Object.assign({}, job, { id: j2.id })]); ok(!/이미 품앗이로/.test(r.msg || ''), '5 취소한 일감과는 안 겹침 ' + (r.msg || ''));

// 6) 허위배송 기사: 그날 담당 노선이면 base · 스케줄 날짜가 없어도 받은 품앗이
ev("appendObj_(SH.PJOB, { id: 'JX', status: PST.DONE, posterId: '" + D.B + "', poster: '기사B', date: '2026-12-23', kind: '야간', campId: '" + CAMP + "', camp: '군포1캠프', route: '212B', acceptedId: '" + D.C + "', accepted: '기사C', createdAt: nowText_() }); 1");
cell(D.C, '2026-12-23', '휴무');
r = J("fkWeekDrivers_('2026-12-23', '2026-12-23')['군포1|212B'] || []"); ok(r.length === 1 && r[0].name === '기사C' && r[0].base === true, '6 쉬는 날 받은 내 담당 노선 ' + JSON.stringify(r));
ev("appendObj_(SH.PJOB, { id: 'JY', status: PST.DONE, posterId: '" + D.B + "', poster: '기사B', date: '2031-03-05', kind: '야간', campId: '" + CAMP + "', camp: '군포1캠프', route: '212B', acceptedId: '" + D.C + "', accepted: '기사C', createdAt: nowText_() }); pmTouch_(); 1");
r = J("fkWeekDrivers_('2031-03-05', '2031-03-05')['군포1|212B'] || []"); ok(r.length === 1 && r[0].name === '기사C', '6 스케줄에 날짜가 없어도 ' + JSON.stringify(r));

// 7) 끊겼을 때 다시 보내기: 읽기만
['boot.js', 'app.js'].forEach((f) => { const t = fs.readFileSync(path.join(__dirname, f), 'utf8'), can = vm.runInNewContext('(' + t.match(/function canRetry\(opt\) \{.*\}/)[0] + ')', {}), c = (fn) => can({ body: JSON.stringify({ fn, args: [] }) });
  const all = []; fs.readdirSync(SRC).filter((x) => /\.gs$/.test(x)).forEach((x) => (rd(x).match(/^function (api|adm)_\w+/gm) || []).forEach((y) => all.push(y.slice(9))));
  const re = all.filter(c), wr = re.filter((x) => /(Save|Set|Del|Delete|Create|Update|Apply|Action|Cancel|Add|Send|Mark|Close|Post|Upload$|Import|Up)$/.test(x));
  ok(!wr.length && c('adm_listDrivers') && c('adm_schRange') && c('api_mySchedule') && !c('adm_stlTableSave') && !c('api_pmApply') && !c('') && !c('adm_tiFromSettle') && !can({ body: '{"op":"perf"}' }), '7 ' + f + ' 다시 보내는 것 ' + re.length + '개' + (wr.length ? ' 저장: ' + wr : '')); if (f === 'boot.js') console.log('   ' + re.join(' ')); });
ok(/\(selectedId \|\| \(cur && cur\.isNew\)\)/.test(adm), '8 새 기사 입력 중 다른 기사를 열면 물음');
// 9) 배송가이드 덮어쓰기 · 노선 이관 확인 창
r = call('adm_gdSave', [tok, { name: '가', lines: [], pins: [] }]); const g1 = r.list[0];
KDate.__setClock(() => Date.parse('2026-12-10T10:05:00+09:00'));
r = call('adm_gdSave', [tok, { id: g1.id, base: g1.at, name: '나', lines: [], pins: [] }]); ok(r.ok, '9 내가 연 그대로면 저장');
r = call('adm_gdSave', [tok, { id: g1.id, base: g1.at, name: '다', lines: [], pins: [] }]); ok(!r.ok && r.code === 'STALE', '9 그 사이 바뀌었으면 물음');
r = call('adm_gdSave', [tok, { id: g1.id, base: g1.at, force: 1, name: '다', lines: [], pins: [] }]); ok(r.ok && r.list[0].name === '다', '9 덮어쓰기로 하면 저장');
r = call('adm_gdSave', [tok, { id: g1.id, name: '라', lines: [], pins: [] }]); ok(r.ok, '9 예전 화면(base 없음)은 그대로');
ok(/rcFormKey\(f\) !== RC\.planKey/.test(adm), '10 이관: 미리보기 뒤 바뀌면 다시 미리보기');
console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
