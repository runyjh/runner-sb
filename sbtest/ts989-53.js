// (S989-53) 정산 표: 끝이 시작보다 빠른 기간 · 못 읽는 용차업체 맡은 노선은 저장 때 알림
//  사용: node sbtest/ts989-53.js <runner-allinone 폴더>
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
const clock = (t) => KDate.__setClock(() => Date.parse(t + '+09:00'));
clock('2026-12-10T10:00:00');
fresh().ensureColumns_();
ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
const tok = fresh().__sbLogin('boss', true).token;
const R = [], rep = (ok, n, d) => { R.push(!!ok); console.log((ok ? 'OK ' : '문제 ') + n + (ok ? '' : ' ' + d)); };
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '시험기사', loginId: 'tdrv1', status: ST.ACTIVE, createdAt: nowText_() }); 1");
const sv = (name, row) => { const r = call('adm_stlTableSave', [tok, name, '2026-12', [row]]); return r.out || r; };
const ok = (n, name, row) => { const r = sv(name, row); rep(r.ok, n, JSON.stringify(r).slice(0, 200)); };
const no = (n, name, row, re) => { const r = sv(name, row); rep(!r.ok && re.test(JSON.stringify(r)), n, JSON.stringify(r).slice(0, 200)); };
const T = { name: '시험기사', driverId: 'D1', price: '1000', routes: '708C' }, U = { cid: 'tdrv9', name: '시험기사', driverId: 'D1' }, C = { name: '임대료', amt: '1000' }, V = { name: '가나용차', price: '1000' };
no('1 일시단가 거꾸로 된 기간', 'tmp', { ...T, from: '2026-12-10', to: '2026-12-05' }, /보다 빠릅니다/);
ok('2 같은 날 하루', 'tmp', { ...T, from: '2026-12-10', to: '2026-12-10' }); ok('3 종료일 비움', 'tmp', { ...T, from: '2026-12-10', to: '' });
no('4 아이디 사용 기록', 'usage', { ...U, from: '2026-12-10', to: '2026-11-10' }, /보다 빠릅니다/);
no('5 고정 운영비 월', 'cost', { ...C, from: '2027-01', to: '2026-12' }, /보다 빠릅니다/); ok('6 고정 운영비 정상', 'cost', { ...C, from: '2026-12', to: '2027-01' });
no('7 용차업체 노선 기간', 'vendors', { ...V, routes: '인천7 919CD', rFrom: '2026-12-10', rTo: '2026-12-01' }, /보다 빠릅니다/);
ok('8 맡은 노선 읽힘', 'vendors', { ...V, routes: '인천7 919CD, 시흥2 708C' }); ok('9 캠프 이어 적기', 'vendors', { ...V, routes: '인천7 919CD, 920A · F_삼성1 204D' });
no('10 캠프 없는 노선', 'vendors', { ...V, routes: '919CD' }, /맡은 노선/); no('11 둘째만 못 읽음', 'vendors', { ...V, routes: '인천7 919CD, 아무거나 적음' }, /맡은 노선/);
{ const r = sv('banktx', { date: '2026-12-01', kind: '이체', from: '', to: '', amt: '1' }); rep(!/보다 빠릅니다/.test(JSON.stringify(r)), '12 통장 칸은 기간으로 안 봄', JSON.stringify(r)); }
{ const r = call('adm_stlTableSave', [tok, 'split', '2026-12', [{ from: '시험기사', to: '가', target: '1000' }]]); rep(!/보다 빠릅니다/.test(JSON.stringify(r)), '13 매출 분할 명의자 칸은 기간으로 안 봄', JSON.stringify(r)); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
