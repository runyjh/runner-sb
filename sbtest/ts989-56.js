// (S989-56) 검토에서 나온 것: 일시단가 「시흥2 708C,D」 · 「시흥2 캠프 708C」 캠프 유지 · 「708C D1 708D」 · 옛 줄이 있어도 다른 줄 저장 · 같은 날 다른 칸의 부담자여도 자기 차액 청구 줄 · 신고 글 수
//  사용: node sbtest/ts989-56.js <runner-allinone 폴더>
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
const p = (t) => J("(function () { const x = stlTmpRoutes_(" + JSON.stringify(t) + "); return x.join() + (x.bad.length ? ' ✗' + x.bad.join() : ''); })()");
[['시흥2 708C,D', '시흥2|708C,시흥2|708D'], ['시흥2 캠프 708C', '시흥2|708C'], ['708C D1 708D', '708C,708D'], ['시흥2 708C 야간 708D', '시흥2|708C,시흥2|708D ✗야간'], ['708-1', '708-1'], ['A101, 708C', 'A101,708C'], ['시흥2|708C,709A', '시흥2|708C,709A'], ['708C,D', '708C,708D'], ['시흥2 708C, 시흥1 D', '시흥2|708C ✗D']]
  .forEach(([t, w]) => rep(p(t) === w, '「' + t + '」 → ' + w, p(t)));
ev("appendObj_(SH.DRIVERS, { id: 'D1', name: '가기사', loginId: 'tdrv1', baseRoute: '708C', status: ST.ACTIVE, createdAt: nowText_() }); appendObj_(SH.DRIVERS, { id: 'D2', name: '나기사', loginId: 'tdrv2', baseRoute: '709A', status: ST.ACTIVE, createdAt: nowText_() }); 1");
const T = (routes, from, to, price) => ({ name: '가기사', driverId: 'D1', from: from || '', to: to || '', price: price || '1000', routes, memo: '' }), sv = (rows) => { const r = call('adm_stlTableSave', [tok, 'tmp', '2026-12', rows]); return r.out || r; };
let r = sv([T('708C 야간 708D')]); rep(!r.ok && /노선 번호로/.test(r.msg), '못 읽는 말이 섞이면 알림', JSON.stringify(r).slice(0, 200));
ev("stlAppend_('stl_tmp', [{ driverId: 'D1', name: '가기사', from: '2026-12-10', to: '2026-12-01', price: '900', routes: '옛 메모' }]); stlBump_(); 1");
r = sv([T('옛 메모', '2026-12-10', '2026-12-01', '900'), T('709A')]); rep(r.ok, '이미 있던 옛 줄은 그대로 두고 저장', JSON.stringify(r).slice(0, 200));
r = sv([T('옛 메모', '2026-12-10', '2026-12-02', '900')]); rep(!r.ok && /보다 빠릅니다/.test(r.msg), '새로 고친 거꾸로 된 기간은 알림', JSON.stringify(r).slice(0, 200));
ev("stlAppend_('stl_vendors', [{ name: '히어로', ids: 'h1', price: '900', status: '사용' }]); stlBump_(); 1");
const y = J("(function () { schYongSync_([{ row: 'D2', date: '2026-12-20', value: '용차 히어로 (청구없음) [709A · 부담 가기사 100]', old: '' }]); schYongSync_([{ row: 'D1', date: '2026-12-20', value: '용차 히어로', old: '' }]); return stlRead_('stl_yongcha').filter(function (r) { return r.date; }).map(function (r) { return r.payer + r.route + (r.unitCut || ''); }).join(); })()");
rep(y === '가기사709A100,가기사708C', '다른 칸의 부담자여도 자기 칸 차액 청구 줄이 생김', y);
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
