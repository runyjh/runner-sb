// (S940) 품앗이: 배차 확정 완료 표시 되살림(같은 이름 함수가 겹쳐 빈 값) · 근무 있는 날 제안 수락은 막고 제안은 그대로 · 알림 기록의 실패 이름 · 같은 이름 함수 금지
//  사용: node sbtest/ts940.js <runner-allinone 폴더>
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
r = call('api_pmSave', [T.P, job]); const j1 = r.id;
call('api_pmApply', [T.B, j1, '']);
r = call('api_pmDecide', [T.P, j1, call('api_pmJob', [T.P, j1]).job.apps[0].id, 'accept']);
ok(r.ok, '1b 배차 확정 ' + (r.msg || ''));
// 확정되면 맡긴 칸은 휴무로 바뀌므로, 그 노선이 남아 있는 칸(예전 자료)일 때만 표시됨 → 함수에 칸을 직접 줌
r = J("pmDoneOf_('" + D.P + "', { '2026-12-15': '군포1 212A' }, '군포1')");
ok(r['2026-12-15'] && r['2026-12-15'][0].id === j1, '1c 「배차 확정 완료」 자료 ' + JSON.stringify(r));
// 2) 근무가 있는 날의 제안 수락 → 막고 제안은 그대로
call('adm_schSave', [tok, [{ row: D.C, date: '2026-12-17', value: '강서1 527B', old: '' }]]); // 다른 캠프 출근 (같은 캠프 출근은 「추가 물량」으로 됨)
r = call('api_pmSave', [T.P, Object.assign({}, job, { date: '2026-12-17', offerToId: D.C })]); const j2 = r.id;
ok(!!j2, '2a 제안 등록 ' + (r.msg || ''));
r = call('api_pmOfferReply', [T.C, j2, true]);
const st = J("readAll_(SH.PAPP).filter(function(o){return o.jobId==='" + j2 + "';}).map(function(o){return o.status;})").join();
ok(!r.ok && st === '제안', '2 근무 있는 날 수락: 막고 제안은 그대로 (' + (r.ok ? '수락됨' : r.msg) + ' · ' + st + ')');
// 3) adm_pmDoneOf (이슈 창의 받은 품앗이 목록)는 그대로
r = call('adm_pmDoneOf', [tok, D.B, '2026-12-15']);
ok(r.ok && JSON.stringify(r).indexOf(j1) >= 0, '3 받은 품앗이 목록 ' + JSON.stringify(r).slice(0, 120));
// 5) 같은 근무자로 연결된 명의 아이디로 뛰는 날도 근무 (마감보고 · 품앗이 겹침)
ev("var o = driverById_('" + D.C + "'); writeFields_(SH.DRIVERS, o._row, { workerId: '" + D.B + "', loginId: 'aliasc' }); forgetDriver_(o); 1");
call('adm_schSave', [tok, [{ row: D.B, date: '2026-12-18', value: '212A (aliasc) 업무등록', old: '' }, { row: D.B, date: '2026-12-19', value: '212A (someone) 업무등록', old: '' }]]);
ok(ev("!!pmWorkCell_('" + D.B + "', '2026-12-18')") && !ev("!!pmWorkCell_('" + D.B + "', '2026-12-19')"), '5a 품앗이 근무 겹침: 연결된 명의 아이디 칸 = 근무 · 남의 아이디 칸 = 아님');
ok(J("schWorkDates_('" + D.B + "', '2026-12-18', '2026-12-19')").join() === '2026-12-18', '5b 근무일 목록');
ok(ev("!!eodWorkOf_(driverById_('" + D.B + "'), '2026-12-18')") && ev("eodRoster_('2026-12-18', '" + CAMP + "').length") >= 1, '5c 마감보고 대상');
// 6) 서류 기한 알림: 앱 정지 기사에게는 안 감
const rem = (st) => { ev("var o = driverById_('" + D.C + "'); writeFields_(SH.DRIVERS, o._row, { status: ST." + st + " }); forgetDriver_(o); 1");
  return ev("(function () { var t = docCfg_().types.filter(function (x) { return x.remind; })[0], due = t.remind === 'd1' ? '2026-12-11' : '2026-12-10'; appendObj_(SH.DREQ, { id: uniqId_('Q'), driverId: '" + D.C + "', name: '기사C', typeId: t.id, type: t.name, status: DOC_ST.REQ, due: due, reqAt: '2026-12-08 10:00:00' }); var n0 = readAll_(SH.PALERT).length; cache_().remove('docTick'); docTick_(); return readAll_(SH.PALERT).length - n0; })()"); };
const s0 = rem('STOPPED'), s1 = rem('ACTIVE');
ok(s0 === 0 && s1 >= 1, '6 서류 기한 알림: 정지 ' + s0 + '건 · 사용 중 ' + s1 + '건');
// 7) 허위배송 · 미회수 사진의 「그날 그 노선을 탄 기사」: 품앗이로 받은 기사 · 넘긴 기사는 뺌 · 노쇼 칸은 탄 것이 아님
call('adm_schSave', [tok, [{ row: D.P, date: '2026-12-15', value: '군포1 212A', old: ev("schCellsOf_('" + D.P + "', ['2026-12-15'])['2026-12-15'] || ''") }, { row: D.P, date: '2026-12-16', value: '노쇼 212A', old: '' }]]);
const who = (d) => (J("fkWeekDrivers_('" + d + "', '" + d + "')['군포1|212A'] || []")).map((x) => x.name + x.days).join();
ok(who('2026-12-15') === '기사B1', '7a 품앗이 날 = 받은 기사만 (' + who('2026-12-15') + ')');
ok(who('2026-12-16') === '', '7b 노쇼 칸 = 아무도 안 탐 (' + who('2026-12-16') + ')');
ok(who('2026-12-18') === '기사B1', '7c 연결된 명의 아이디로 뛴 날 = 근무자 (' + who('2026-12-18') + ')');
// 8) 신규입차 Commit: 연결된 다른 명의 아이디도 따로 셈
const cm = J("cmList_()");
ok(cm.items.concat(cm.idle, cm.warn).some((x) => x.loginId === 'aliasc'), '8 신규입차 Commit 에 연결된 명의 아이디 ' + cm.items.map((x) => x.loginId + ' ' + x.date).join(' · '));
// 9) 쿠팡 업로드 표: 「노쇼 212A」 · 「병가 212A」 칸은 입차로 올리지 않음
call('adm_schSave', [tok, [{ row: D.P, date: '2026-12-17', value: '병가 212A', old: ev("schCellsOf_('" + D.P + "', ['2026-12-17'])['2026-12-17'] || ''") }]]);
const up = JSON.parse(ev("(function () { var s = parseYmd_('2026-12-13'), r = schBuildUpload_(schRead_(s, addDays_(s, 6)), { bizNo: '1', wave: 'WAVE1', target: '2026-12-14', maxDays: 6 }); return JSON.stringify(r); })()"));
const upBad = JSON.stringify(up).match(/\["2026-12-1[67]","1","[^"]*","WAVE1","[^"]*","출근"[^\]]*기사P"\]/g) || [];
ok(!upBad.length, '9 노쇼 · 병가 칸은 업로드 줄에 없음 ' + upBad.join(' '));
// 10) 노선 이관: 정지해 둔 글자는 새 노선에 만들지 않음
call('adm_routeSave', [tok, { campId: CAMP, code: '410AB' }]); call('adm_routeSave', [tok, { campId: CAMP, code: '410CD', status: '정지' }]);
r = call('adm_rcMove', [tok, { fromCampId: CAMP, fromNum: '410', toCampId: CAMP, toNum: '505', date: '2026-12-20' }, false]);
const made = call('adm_routeAll', [tok]).routes.filter((x) => /^505/.test(x.code)).map((x) => x.code).join();
ok(r.ok && made === '505AB', '10 이관한 새 노선 = 쓰는 글자만 (' + (r.msg || made) + ')');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
