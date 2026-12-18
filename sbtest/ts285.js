// (S285~S297) 기사앱 · 품앗이 · 홈: 2026-11-29 대표 "전부 파악된거 고쳐" — 찾아 둔 것 한꺼번에
//  S285 품앗이 확인 숫자 하나로 · S286 내 캠프: 같은 노선 품앗이 한 번만 · S287 내 캠프: 「출근, 다른 캠프 노선」 · S288 한 달: 확정/예상
//  S289 정산 마감 안내 계정별 · S290 맡긴 일감 7일 · S291 알림 숫자 · S292 끈 품앗이 메뉴 8개 · S293 설치 안내 한 벌
//  S294 홈 「오늘 미입차」 · S295 지원 가능 판단 하나로 + 추가 물량 확인 · S296 내 캠프 「확정 완료」 · S297 큰 글씨 품앗이 탭
//  사용: node sbtest/ts285.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const SRC = path.join(process.argv[2], 'src'), rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const ix = rd('Index.html'), pmg = rd('Pumasi.gs'), code = rd('Code.gs'), home = rd('Home.gs'), cfg = rd('AppCfg.gs');
const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const ev = (src) => fresh().__sbEval(src);
const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
let clock = '2026-11-24T11:00:00+09:00'; KDate.__setClock(() => Date.parse(clock));
fresh().ensureColumns_();
fresh().__sbEval("appSetPut_('pmTierWk', '0', ''); appSetPut_('pmTier2', '0', ''); 1"); // (S792) 시점별 단가는 ts792 에서 · 여기는 예전 당일 할증만
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
call('adm_campSave', [tok, { name: '삼성1캠프' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['204D', '205A', '205B'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_createDriver', [tok, { name: '김나봄', loginId: 'kdy01', driverType: '고정', phone: '010-4300-1010', schCampId: C1, baseRoute: '204D' }]);
call('adm_createDriver', [tok, { name: '기사X', loginId: 'kx01', driverType: '고정', phone: '010-4300-1011', schCampId: C1, baseRoute: '205AB' }]);
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { D[d.name] = d.id; });
const TK = (n) => ev("createSession_('" + D[n] + "', true).token");
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
call('adm_schSave', [tok, [{ row: D['김나봄'], date: '2026-11-26', value: '204D', old: '' }]]);
const j1 = call('api_pmGive', [TK('김나봄'), { date: '2026-11-26' }]).ids[0];
// ── S295: 카드에도 서버 판단
let L = call('api_pmList', [TK('기사X'), {}]);
const c1 = (L.jobs || []).find((j) => j.id === j1);
ok(c1 && c1.canApply === '', 'S295-1 일감 카드에 서버 판단(지원 가능 = 빈 글)이 실려 옴 (' + JSON.stringify(c1 && c1.canApply) + ')');
call('api_pmApplyMany', [TK('기사X'), [j1], '']);
L = call('api_pmList', [TK('기사X'), {}]); const c2 = (L.jobs || []).find((j) => j.id === j1);
ok(c2 && typeof c2.canApply === 'string' && c2.canApply !== '', 'S295-2 이미 지원한 일감은 안 되는 까닭이 실려 옴 (' + (c2 && c2.canApply) + ')');
ok(/!j\.work && !j\.canApply;/.test(ix) && /else if \(j\.canApply\) \{ cls = 'x';/.test(ix), 'S295-3 카드가 그 판단을 씀 (고를 수 있게 보였다가 거절되지 않게)');
ok(/const PM_ADD_T = '⚠ 출근입니다\. 추가물량 지원하시는 겁니까\?';/.test(ix) && /pmAsk\(add \? PM_ADD_T : off \|\| !pmExt/.test(ix) && /pmAsk\(add \? PM_ADD_T : '이 코드에 품앗이 지원할까요\?'/.test(ix) && /add \? PM_ADD_T : lab \+ ' 품앗이 지원할까요\?'/.test(ix), 'S295-4 추가 물량 확인 창이 카드 · 상세 · 정보 창 세 곳 모두에 (S197 문구 하나)');
ok(/off = (PM_DET_OFFICE|\(PM_DET_OFFICE \|\| PM_DET_FAST\)) && !add;/.test(ix), /* (S777) 선착순 기사 일감도 같은 규칙 */ 'S295-5 사무실 일감이라도 추가 물량이면 「바로 확정」이라고 하지 않음 (S234)');
// ── S285: 확인 숫자
const m1 = call('api_pmList', [TK('김나봄'), {}]), m2 = call('api_pmMine', [TK('김나봄'), 'posted']), m3 = call('api_myInfo', [TK('김나봄')]);
ok(m1.chk && m1.chk.waiting === 1 && m1.chk.offers === 0 && m2.chk && m2.chk.waiting === 1, 'S285-1 목록 · 확인 탭이 같은 숫자를 받음 (새 지원 ' + (m1.chk && m1.chk.waiting) + ')');
ok(m3.stats && m3.stats.waiting === m1.chk.waiting, 'S285-2 마이페이지 숫자와도 같음');
call('api_pmClose', [TK('김나봄'), j1, 'close']);
const m4 = call('api_pmMine', [TK('김나봄'), 'posted']);
ok(m4.chk && m4.chk.waiting === 0, 'S285-3 마감한 일감의 지원은 세지 않음 (예전: 확인 탭만 계속 셈) (' + JSON.stringify(m4.chk) + ')');
ok(/let PMN = \{ w: 0, of: 0 \};/.test(ix) && /const w = PMN\.w, of = PMN\.of;/.test(ix) && !/PMC\.posted\.forEach\(\(j\) => \(j\.apps \|\| \[\]\)\.forEach\(\(a\) => \{ if \(a\.status === '지원'\) k\[/.test(ix), 'S285-4 화면은 서버 숫자만 씀 (다시 세지 않음)');
// ── S290: 맡긴 일감 7일
clock = '2026-11-29T11:00:00+09:00'; const p3 = call('api_pmMine', [TK('김나봄'), 'posted']);
clock = '2026-12-06T11:00:00+09:00'; const p10 = call('api_pmMine', [TK('김나봄'), 'posted']);
ok((p3.jobs || []).some((j) => j.id === j1) && !(p10.jobs || []).some((j) => j.id === j1), 'S290-1 끝난 맡긴 일감은 배차일 뒤 7일까지만 보임 (3일 뒤 ' + (p3.jobs || []).length + '건 · 10일 뒤 ' + (p10.jobs || []).length + '건)');
clock = '2026-11-24T11:00:00+09:00';
// ── S292: 끈 메뉴
const MF = J('APP_MENU_FN');
ok(['api_pmAttach', 'api_pmForm', 'api_pmPrice', 'api_pmCancelApply', 'api_pmCancelMany', 'api_pmClose', 'api_pmAvailMine', 'api_pmOfferReply'].every((k) => MF[k] === 'pm'), 'S292-1 품앗이 메뉴를 끄면 빠져 있던 기능 8개도 막힘');
ok(!MF.api_pmAlerts && !MF.api_pmPushSave, 'S292-2 알림 목록 · 휴대폰 알림은 그대로 (품앗이 메뉴와 무관)');
// ── S291 · S294 · S287 서버
ok(/unread: list\.slice\(0, 50\)\.filter\(function \(a\) \{ return !a\.readAt; \}\)\.length,/.test(pmg), 'S291-1 안 읽은 알림 수 = 보이는 50건 기준');
ok(/if \(now\.length && miToday\) \{/.test(home) && /has\[String\(x\.driverId\)\] = 1/.test(home) && !/if \(now\.length\) out\.todo = out\.todo\.filter\(function \(x\) \{ return x\.k !== 'mi'; \}\);/.test(home), 'S294-1 홈 「오늘 미입차 · 노쇼」: 오늘 이슈가 있는 기사의 칸만 뺌 (통째로 빼지 않음)');
(() => { const m = /const oc = campInCell\(v\.split\((\/.*?\/)\)\[0\]\);/.exec(code); const re = m ? eval(m[1]) : null;
  ok(re && '출근, 강서1 527B'.split(re)[0] === '출근' && '강서1 527B'.split(re)[0] === '강서1 527B' && '212AB, F_삼성1 204D'.split(re)[0] === '212AB', 'S287-1 「출근, 강서1 527B」는 내 캠프 출근으로 봄 · 「강서1 527B」만 적힌 날은 예전처럼 다른 캠프'); })();
ok(/pps = mv \? schParts\(mv, rtAt\(me, dd\)\) : null;/.test(ix) && /pps = v \? schParts\(v, xr\) : null,/.test(ix), 'S287-2 내 캠프 화면도 한 달 화면처럼 캠프별로 나눠 보임');
// ── 화면 쪽
ok(/pmCell\(r, dd, pc\)\.html/.test(ix), 'S286-1 내 캠프: 내 칸 노선과 같은 품앗이는 한 번만');
ok(/est: pl && pl\.v \? 1 : r\.cells\[d\] \? \(d > scWeekEnd\(r\.today\) \? 1 : 0\) : undefined,/.test(ix) && /const sunThis = scWeekEnd\(r\.today\);/.test(ix), 'S288-1 한 달 화면도 「이번 주는 확정 · 그 뒤는 예상」 (두 화면이 같은 기준)');
ok(/const k = ntUk\('runner\.slipPop'\) \+ '\.' \+ x\.month \+ '\.' \+ x\.at;/.test(ix), 'S289-1 정산 마감 안내 「봤음」을 계정별로 기억');
ok(/help\(steps\(\)\);/.test(ix) && (ix.match(/홈 화면에 추가<\/b>를 누릅니다'/g) || []).length === 1 && /: ios \? INST_IOS/.test(ix) && /INST_IOS\.map\(\(x, i\) =>/.test(ix), 'S293-1 설치 순서 글이 한 곳에만 (아이폰 순서는 설치 창 · 알림 창 공용)');
ok(/out\.pmDone = pmDoneOf_\(String\(me\.id\), mc, out\.camp \|\| ''\);/.test(code) && /\(\(r\.pmDone \|\| \{\}\)\[dd\] \|\| \[\]\)\.length \? '<span title="품앗이 배차 확정 완료">✅<\/span>'/.test(ix), 'S296-1 내 캠프에도 「배차 확정 완료」 표시 (맡김 줄과 겹쳐 보이지 않게)');
ok(/\.segm\.pmtabs button \{ flex: 1 1 auto; min-width: 0; padding-left: 6px; padding-right: 6px; overflow: hidden; text-overflow: ellipsis; \}/.test(ix), 'S297-1 품앗이 맨 위 탭이 화면 너비를 넘지 않음');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
