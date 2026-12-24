// (S946) 속도 기록 하루 요약(perf_daily)이 같은 날 · 같은 함수로 수십 줄씩 쌓이던 것: 새벽에 한 줄로 더함 · 낮에는 500줄 모였을 때만 정리
//  사용: node sbtest/ts946.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const E = engineSource(path.join(process.argv[2], 'src')), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
const S = sbMakeStore(); S.DateCls = KDate;
const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
const K = (c) => 'A'.repeat(42) + c + '=';
Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: K('A'), MAC_KEY: K('E'), PEPPER: K('I') });
const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
KDate.__setClock(() => Date.parse('2026-12-10T10:00:00+09:00'));
fresh().ensureColumns_(); fresh().__sbEval("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token; call('adm_campSave', [tok, { name: '군포1캠프' }]);
const ev = (s) => fresh().__sbEval(s), J = (s) => JSON.parse(ev('JSON.stringify(' + s + ')'));
const sum = () => J("(function () { var R = readAll_(SH.PDAY), k = {}, d = {}; R.forEach(function (r) { var x = r.day + '|' + r.app + '|' + r.fn; k[x] = 1; d.n = (d.n || 0) + +r.n; d.rt = (d.rt || 0) + +r.rt; d.srv = (d.srv || 0) + +r.srv; d.mx = Math.max(d.mx || 0, +r.rtMax); }); return { rows: R.length, uniq: Object.keys(k).length, d: d, sorted: R.every(function (r, i) { return !i || R[i - 1].day <= r.day; }) }; })()");
ev(`var L = []; for (var d = 1; d <= 9; d++) for (var b = 0; b < (d < 3 ? 1 : 60); b++) for (var f = 0; f < 40; f++) L.push({ day: '2026-12-0' + d, app: '관리자앱', fn: 'adm_f' + f, n: b + 1, rt: f * 7 + b, rtMax: b * 10, srv: f }); appendObjs_(SH.PDAY, L); 1`);
const s0 = sum(); let nights = 0; for (; nights < 5; nights++) { ev('perfRollup_(); 1'); const s = sum(); if (nights === 0) ok(s.rows < s0.rows && s.rows > s.uniq, '1 첫날은 1만 줄만 ' + s0.rows + ' → ' + s.rows); if (s.rows === s.uniq) break; }
const s1 = sum(); ok(nights < 4 && s1.rows === 360 && s1.uniq === s0.uniq, '2 ' + (nights + 1) + '밤 뒤 날 · 함수마다 한 줄 ' + s1.rows);
ok(JSON.stringify(s1.d) === JSON.stringify(s0.d) && s1.sorted, '3 합계 그대로 · 날짜 순서 ' + JSON.stringify(s1.d));
const g = S.props && J("(function () { perfRollup_(); return readAll_(SH.PDAY).length; })()"); ok(g === 360, '4 정리된 뒤에는 건드리지 않음 ' + g);
// 낮: 3천 줄 넘어도 하루 지난 줄이 500줄 못 되면 그대로 · 넘으면 정리
const fill = (n, at) => ev("var L = []; for (var i = 0; i < " + n + "; i++) L.push({ at: '" + at + "', app: '관리자앱', view: 'x', fn: 'adm_x', n: 1, rt: 5, rtMax: 5, srv: 1 }); appendObjs_(SH.PERF, L); 1");
const send = () => { const r = call('adm_perf', [tok, [{ v: 'a', f: 'adm_y', n: 1, rt: 3, mx: 3, sv: 1 }]]); return [r.n, ev('sheet_(SH.PERF).getLastRow() - 1')]; };
fill(100, '2026-12-08 10:00:00'); fill(3000, '2026-12-10 09:00:00'); let r = send(); ok(r[0] === 1 && r[1] === 3101, '5 지난 줄 100 → 그대로 ' + r);
KDate.__setClock(() => Date.parse('2026-12-11T09:30:00+09:00')); ev("cache_().remove('pf:trim'); 1"); r = send(); ok(r[1] === 2 && sum().rows === 362, '6 하루 지난 3,100줄 → 요약하고 지움 ' + r + ' ' + sum().rows);
console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
