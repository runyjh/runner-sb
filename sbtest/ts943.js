// (S943) 정산 설정 값 검사: 「25일」 · 「0.9」 · 「10만」 · 원천세율 · 러너 부담률
//  사용: node sbtest/ts943.js <runner-allinone 폴더>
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
const cfg = (re, v) => { const t = call('adm_stlTable', [tok, 'config', '2026-12']); return call('adm_stlTableSave', [tok, 'config', '2026-12', t.rows.map((r) => Object.assign({}, r, re.test(r.label) ? { value: v } : {})), t.seen]); };
let r = cfg(/없음/, ''); ok(r.ok, '0 그대로 저장 ' + (r.msg || ''));
[[/^기사 지급일 \(/, '25일'], [/^기사 지급일 \(/, '32'], [/^산재보험료율/, '0.9'], [/^산재보험료율/, '1,76%'], [/^퇴사 보류금 기본/, '10만'], [/^고용보험 적용/, '80만원'], [/^부가세율/, '십퍼']].forEach(([re, v]) => { r = cfg(re, v); ok(!r.ok, '1 막음: ' + (r.msg || v + ' 저장됨')); });
[[/^기사 지급일 \(/, '25'], [/^산재보험료율/, '0.9%'], [/^퇴사 보류금 기본/, '200,000원'], [/^분실파손 기사 부담률/, '0%'], [/^퇴사 보류금 기본/, '']].forEach(([re, v]) => { r = cfg(re, v); ok(r.ok, '2 저장: ' + v + ' ' + (r.msg || '')); });
const camp = (o) => call('adm_stlTableSave', [tok, 'camps', '2026-12', [Object.assign({ kind: '캠프', camp: '군포1캠프' }, o)], undefined]);
[['san', '0.9', 0], ['goy', '1', 0], ['san', '1.76', 1], ['san', '0.0176', 1], ['runner', '반반', 0], ['runner', '100%', 1], ['runner', '0.5', 1], ['expense', '34.6%', 1]].forEach(([k, v, w]) => { r = camp({ [k]: v }); ok(r.ok === !!w, '3 ' + k + ' ' + v + ' = ' + (r.ok ? '저장' : r.msg)); });
const st = (v) => call('adm_stlTableSave', [tok, 'staff', '2026-12', [{ name: '직원', pay: '1000000', taxRate: v }], undefined]);
[['', 1], ['3.3%', 1], ['3.3', 1], ['0.033', 1], ['0', 1], ['삼점삼', 0], ['1', 0], ['3,3%', 0]].forEach(([v, w]) => { r = st(v); ok(r.ok === !!w, '4 원천세율 「' + v + '」 = ' + (r.ok ? '저장' : r.msg)); });
[['₩', 0], ['%', 0], ['원', 0], ['', 1]].forEach(([v, w]) => { r = cfg(/^퇴사 보류금 기본/, v); ok(r.ok === !!w, '5 기호만 「' + v + '」 = ' + (r.ok ? '저장' : r.msg)); });
const cut = (v) => fresh().__sbEval('schMemoCut_(' + JSON.stringify(v) + ')'), wd = (v) => fresh().__sbEval('schWorkDay_(' + JSON.stringify(v) + ', [])');
[['[병가 대체] [참고 410A]', false], ['410A [대체 사유: 병가]', true], ['410A [병가 대체, 강서1 527B]', true], ['410A [노쇼]', false], ['휴무 [병가 대체]', false]].forEach(([v, w]) => { ok(!!wd(v) === w, '6 근무일 「' + v + '」 = ' + wd(v) + ' (' + cut(v) + ')'); });
console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
