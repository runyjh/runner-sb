// (S667) 피크 '평소' = 지난 정산기간(26~25일) 같은 요일 평균 · 공휴일 · 피크일 제외 · 그 요일 3일 미만이면 null(앱이 하루 평균으로)
//  사용: node sbtest/ts667.js <runner-allinone 폴더>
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
call('adm_campSave', [tok, { name: '군포1캠프' }]);
const C1 = call('adm_routeAll', [tok]).camps[0].id;
['212A', '212B'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
call('adm_createDriver', [tok, { name: '기사A', loginId: 'adrv01', driverType: '고정', phone: '010-4000-2010', schCampId: C1, baseRoute: '212A' }]);
const DA = call('adm_listDrivers', [tok]).rows[0].id, TA = ev("createSession_('" + DA + "', true).token");
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const HOL = { '2026-09-26': 1, '2026-10-03': 1, '2026-10-05': 1, '2026-10-09': 1 };
const dates = []; for (let t = Date.parse('2026-09-26T00:00:00Z'); t <= Date.parse('2026-10-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const raw = [];
dates.forEach((d) => {
  const w = new Date(d + 'T00:00:00Z').getUTCDay();
  const qa = HOL[d] ? 5 : d === '2026-10-01' ? 1000 : w === 1 ? 200 : 100; // 월요일 많음 · 10/1 지난 피크 · 공휴일 적음
  raw.push(['배송', 'adrv01', '212A', d, '군포1캠프', '일반', '러너', qa, 7, 1000, 0, qa * 1000, 0, qa * 1000, 0]);
  if (w !== 2) raw.push(['배송', 'adrv01', '212B', d, '군포1캠프', '일반', '러너', 170, 0, 1000, 0, 170000, 0, 170000, 0]); // 화요일 배송 없음
});
const im = call('adm_stlImport', [tok, { month: '2026-10', round: 1, file: 't.xlsx', raw, loss: [] }]);
ok(im.ok, '0 정산 원본 올림 ' + (im.msg || ''));
const ps1 = call('adm_peakSave', [tok, { period: '2026-10', file: 'p10.xlsx', rows: [{ camp: '군포1캠프', code: '212A', date: '2026-10-01', qty: 900 }, { camp: '군포1캠프', code: '212A', date: '2026-10-02', qty: 900 }] }]);
const ps2 = call('adm_peakSave', [tok, { period: '2026-12', file: 'p12.xlsx', rows: [{ camp: '군포1캠프', code: '212A', date: '2026-11-30', qty: 300 }, { camp: '군포1캠프', code: '212A', date: '2026-12-02', qty: 150 }, { camp: '군포1캠프', code: '212B', date: '2026-12-01', qty: 200 }] }]);
ok(ps1.ok && ps2.ok, '0b 피크 파일 두 달 올림');
const pk = call('api_myPeak', [TA]);
const k = Object.keys(pk.avg || {}).find((x) => /212A$/.test(x)), kb = Object.keys(pk.avg || {}).find((x) => /212B$/.test(x));
const wa = (pk.wavg || {})[k] || [], wb = (pk.wavg || {})[kb] || [];
// 212A: 남는 날 = 30일 - 공휴일 4 - 피크일 2(10/1 · 10/2) = 24일 · 월요일 3일(9/28 · 10/12 · 10/19) 200 · 나머지 21일 100 → (600+2100)/24 = 112.5 (소수 한 자리)
ok(pk.avg[k] === 112.5, '1 하루 평균은 공휴일 · 피크일 빼고 (' + pk.avg[k] + ')');
ok(wa[1] === 200, '2 월요일 평균 = 200 (10/5 대체공휴일 빼고 3일) (' + wa[1] + ')');
ok(wa[3] === 100, '3 수요일 평균 = 100 (' + wa[3] + ')');
ok(wa[4] === 100, '4 목요일 평균 = 100 (10/1 지난 피크 빼고, 1000 안 섞임) (' + wa[4] + ')');
ok(wa[5] === null, '5 금요일은 10/2 피크 · 10/9 한글날 빼면 2일 → null (하루 평균으로) (' + wa[5] + ')');
ok(wb[2] === null && wb[1] === 170, '6 화요일 배송 없는 노선은 그 요일 null (' + JSON.stringify(wb) + ')');
const pl = call('adm_peakList', [tok, '2026-12']);
ok(pl.wavg && pl.wavg[k] && pl.wavg[k][1] === 200, '7 관리자 피크 표에도 같은 요일 평균');
// 정산 원본이 그대로면 다시 읽지 않음
const n = JSON.parse(ev("JSON.stringify((function(){ var n = 0, f = stlReadMonth_; stlReadMonth_ = function (t) { if (t === 'stl_raw') n++; return f.apply(null, arguments); }; pkBase_(); return n; })())"));
ok(n === 0, '8 두 번째 계산은 캐시 (원본 읽기 ' + n + ')');
// (러너 12-11) 최근 정산서 3개월을 같이 — 9월분(8/26~9/25, 212A 매일 100) 추가 → 월요일 = (200×3 + 100×4) ÷ 7 = 142.9
const d9 = []; for (let t = Date.parse('2026-08-26T00:00:00Z'); t <= Date.parse('2026-09-25T00:00:00Z'); t += 864e5) d9.push(new Date(t).toISOString().slice(0, 10));
const im9 = call('adm_stlImport', [tok, { month: '2026-09', round: 1, file: 't9.xlsx', raw: d9.map((d) => ['배송', 'adrv01', '212A', d, '군포1캠프', '일반', '러너', 100, 0, 1000, 0, 100000, 0, 100000, 0]), loss: [] }]);
const w9 = J('pkBase_()')[k] || {};
ok(im9.ok && w9.w && w9.w[1] === 142.9, '10 정산서 두 달이면 두 달의 같은 요일을 모아 평균 (월 ' + (w9.w && w9.w[1]) + ')');
const ST = require('fs').readFileSync(path.join(SRC, 'RoutePerf.gs'), 'utf8');
ok(/withData\.slice\(\)\.sort\(\)\.slice\(-3\)/.test(ST), '11 최대 3개월 (최근 정산서 3개월)');
// 앱 화면 문구
const IX = require('fs').readFileSync(path.join(SRC, 'Index.html'), 'utf8');
ok(/'평소 ' \+ '일월화수목금토'\[wk\] \+ '요일'/.test(IX) && /peakPct\(x\.pct, x\.wk\)/.test(IX), '9 기사 앱 「평소 월요일보다 +N%」');
ok(/\(wk == null \? '와' : '과'\)/.test(IX), '12 하루 평균이면 「평소와 비슷」 (조사)');
// 음수 조정 줄만 있는 날은 배송일로 세지 않음
const nb = J("(function(){ var f = stlReadMonth_; stlReadMonth_ = function (t, m) { var L = f.apply(null, arguments); if (t === 'stl_raw' && m === '2026-10') L = L.concat([{ kind: L[0].kind, route: '212A', camp: L[0].camp, date: '2026-10-26', qty: '-50' }]); return L; }; cache_().put('rpf:v', 'neg' + Date.now()); return pkBase_(); })()");
ok(nb[k] && nb[k].w[1] === 142.9, '13 음수 줄만 있는 날은 평균에 안 들어감 (월 ' + (nb[k] && nb[k].w[1]) + ')');
// (S668) 평소 기준 계산이 실패하면 예전 하루 평균으로 + 기사 앱 결과를 캐시에 남기지 않음
const fb = J("(function(){ pkBase_ = function () { throw new Error('x'); }; var p = pkAvg_(); var put = 0, f = shCPut_; shCPut_ = function (k, v, t) { if (/^mypk/.test(k)) put = t; return f.apply(null, arguments); }; cache_().put('rpf:v', 'fb' + Date.now()); pkMap_(true); return { fb: p.fb, n: Object.keys(p.a).length, put: put }; })()");
ok(fb.fb === true && fb.n > 0 && fb.put === 300, '14 계산 실패 → 예전 하루 평균 · 기사 앱 결과는 5분만 캐시 (' + JSON.stringify(fb) + ')');
const okb = J("(function(){ var p = pkAvg_(); return { fb: p.fb, k: Object.keys(p.a) }; })()");
ok(okb.fb === false && okb.k.length === 2, '15 정상이면 새 계산 결과만 (' + JSON.stringify(okb) + ')');
ok(!/평소 = 최근 정산서/.test(IX), '16 기사 앱 피크 상자에 「평소 = …」 설명 문구 없음 (러너 12-11)');
console.log(bad ? '실패 ' + bad : '모두 통과');
process.exit(bad ? 1 : 0);
