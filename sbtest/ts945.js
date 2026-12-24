// (S945) 캠프 이름을 바꾸면 용차업체 맡은 노선 · 미입차 확정도 같이 · 해가 바뀌어도 지난해 몫 세금 일정이 보임
//  사용: node sbtest/ts945.js <runner-allinone 폴더>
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
const J = (s) => JSON.parse(fresh().__sbEval('JSON.stringify(' + s + ')'));
call('adm_campSave', [tok, { name: '군포12캠프' }]);
const C = call('adm_routeAll', [tok]).camps.find((c) => c.name === '군포1캠프');
fresh().__sbEval("stlAppend_('stl_vendors', [{ name: '가나용차', routes: '군포1 919CD (야간), 920AB, 군포12 527B, 군포1캠프 530A' }, { name: '다라용차', routes: '군포12 100A' }]); 1");
let r = call('adm_schRouteMiss', [tok, { items: [{ date: '2026-12-01', camp: '군포1', units: ['919C'] }, { date: '2026-12-01', camp: '군포12', units: ['527B'] }], result: '미입차' }]); ok(r.ok, '0 미입차 확정 ' + (r.msg || ''));
r = call('adm_campSave', [tok, { id: C.id, name: '의왕3캠프', address: '', memo: '', seen: C.seen || C.updatedAt }]); ok(r.ok, '1 이름 바꾸기 ' + (r.msg || ''));
const v = J("stlRead_('stl_vendors').map(function (x) { return x.routes; })");
ok(v[0] === '의왕3 919CD (야간), 920AB, 군포12 527B, 의왕3캠프 530A' && v[1] === '군포12 100A', '2 용차업체 맡은 노선 ' + JSON.stringify(v));
const m = J("schRmRead_().map(function (x) { return x.camp + ' ' + x.unit; })"); ok(m.join() === '의왕3 919C,군포12 527B', '3 미입차 확정 ' + m.join());
// 세금
fresh().__sbEval("stlAppend_('stl_taxpay', [{ key: 'wht|2026-12', kind: '원천세', amt: '33000', date: '2027-01-09' }, { key: 'vat2|2026', kind: '부가세', amt: '1000000', date: '' }, { key: 'vat1|2026', kind: '부가세', amt: '5', date: '' }]); 1");
KDate.__setClock(() => Date.parse('2027-01-05T10:00:00+09:00'));
r = call('adm_stlTax', [tok, '2027-01']); const f = r.items.filter((x) => /2026/.test(x.key));
ok(r.ok && r.year === '2027' && f.some((x) => x.key === 'vat2|2026' && x.due.slice(0, 7) === '2027-01'), '4 2027-01 에 2026년 2기 부가세 ' + JSON.stringify(f.map((x) => [x.key, x.due, x.period])));
ok(!f.some((x) => x.key === 'vat1|2026') && r.items.every((x, i) => !i || r.items[i - 1].due <= x.due), '5 지난해 안에 끝난 것은 안 보임 · 날짜 순');
ok(new Set(r.items.map((x) => x.key)).size === r.items.length, '6 겹친 줄 없음');
r = call('adm_stlTaxSave', [tok, '2027-01', 'vat2|2026', { amt: '1200000' }]); ok(r.ok, '7 2027-01 화면에서 바로 납부 기록 ' + (r.msg || ''));
r = call('adm_stlTax', [tok, '2026-12']); ok(r.ok && r.items.find((x) => x.key === 'vat2|2026').amt === 1200000 && r.items.filter((x) => /2025/.test(x.key)).length === 0, '8 2026-12 화면은 그대로');
console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
