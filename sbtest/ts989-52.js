// (S989-52) 기사 일시단가 「적용 노선」을 708CD · 708C 708D · 시흥2 708C 처럼 적어도 적용 · 노선이 아닌 글자는 저장 때 알림
//  사용: node sbtest/ts989-52.js <runner-allinone 폴더>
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
const u = (routes, camp, route) => J("stlTmpFor_({ tmp: { X: [{ from: '', to: '', price: '1000', routes: " + JSON.stringify(routes) + " }] } }, 'X', { date: '2026-12-01', camp: " + JSON.stringify(camp) + ", route: " + JSON.stringify(route) + " })");
[['', 1], ['708C,708D', 1], ['708c', 1], ['시흥2|708C', 1], ['시흥2|708C,시흥2|709A', 1], ['708CD', 1], ['708C 708D', 1], ['708D,C', 1], ['708C·709A', 1], ['시흥2 708CD', 1], ['시흥2캠프 708C', 1], ['F_삼성1|708C', 0], ['708C(D1)', 1], ['708D', 0], ['시흥1 708C', 0], ['1708C', 0], ['709CD', 0]]
  .forEach(([t, w]) => { const g = u(t, '시흥2캠프', '708C'); rep(g === (w ? 1000 : 0), '「' + t + '」 → ' + (w ? '적용' : '적용 안 함'), g); });
rep(u('시흥2|708C,709A', '시흥1', '709A') === 1000 && u('시흥2|708C,709A', '시흥1', '708C') === 0, '쉼표 뒤 노선은 캠프 상관없이 (예전과 같음)', '');
rep(u('F_삼성1|204D', 'F_삼성1캠프', '204D') === 1000, 'F_삼성1 캠프', '');
rep(u('708', '시흥2', '708') === 1000 && u('708', '시흥2', '708C') === 0, '번호만 적은 줄은 예전처럼 글자 없는 노선만', '');
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '시험기사', loginId: 'tdrv1', status: ST.ACTIVE, createdAt: nowText_() }); 1");
const sv = (routes) => { const r = call('adm_stlTableSave', [tok, 'tmp', '2026-12', [{ name: '시험기사', driverId: 'D1', from: '', to: '', price: '1000', routes, memo: '' }]]); return r.out || r; };
let r = sv('전부 다'); rep(!r.ok && /노선 번호로/.test(JSON.stringify(r)), '노선이 아닌 글자는 알림', JSON.stringify(r).slice(0, 200));
r = sv('708CD'); rep(r.ok, '「708CD」 저장', JSON.stringify(r).slice(0, 200));
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
