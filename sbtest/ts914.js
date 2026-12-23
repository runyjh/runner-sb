// S914: 통장 내역 — 거래내용에 ] 가 든 출금 줄은 같은 파일을 다시 올릴 때마다 지출 기록이 한 줄씩 늘던 것 (겹침 표시 [통장:키] 를 첫 ] 에서 잘라 읽음) → 키 그대로 견줌
//  사용: node sbtest/ts914.js <runner-allinone 폴더>
const path = require('path');
const { sbMakeStore } = require('./store.js'), { sbMakeGas } = require('./gas.js'), { engineSource, GAS_NAMES } = require('./engine-build.js'), { sbMakeKDate } = require('./kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
const B = ((dir) => {
  const SRC = path.join(dir, 'src');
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
  clock('2026-11-10T10:00:00');
  fresh().ensureColumns_();
  ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
  const tok = fresh().__sbLogin('boss', true).token;
  call('adm_campSave', [tok, { name: '군포1캠프', rot: 'D1,D2' }]);
  const C1 = call('adm_routeAll', [tok]).camps[0].id;
  ['212A', '213A', '213B'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
  const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
  call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 1050, 900]), pr('213', 'A', [1200, 950, 980, 960, 1000]), pr('213', 'B', [1200, 950, 980, 960, 1000])]]);
  const NM = { A: '기사A', B: '기사B', C: '기사C' };
  Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
  const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
  const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
  const row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
  const month = (m) => { const SM = call('adm_stlMonth', [tok, m || '2026-11', true]); if (!SM.ok) console.log('month', SM.msg); const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {}; const w = (k) => (SM.summary.warnings || []).find((x) => x.key === k); return { SM, dv, w, B: dv('기사B').yongPay || 0, C: dv('기사C').depDed || 0 }; };
  return { S, call, ev, J, clock, tok, C1, D, dates, row, month, fresh };
})(process.argv[2]);
const { call, ev, J, clock, tok, D, dates, row, month } = B;
clock('2026-12-12T10:00:00'); const tok2 = B.fresh().__sbLogin('boss', true).token;
const acct = '1002-123-456179';
const rows = () => [
  { date: '2026-12-10', time: '10:00:02', io: '출금', amt: 55000, bal: 98945000, memo: '한국전력 전기요금', kind: '자동이체' },
  { date: '2026-12-10', time: '11:00:03', io: '출금', amt: 33000, bal: 98912000, memo: '[자동]사무실정수', kind: '자동이체' },
  { date: '2026-12-10', time: '12:00:04', io: '출금', amt: 44000, bal: 98868000, memo: '렌탈[12월]정수기[본사]', kind: '자동이체' },
].map((r) => Object.assign({ acct }, r));
const up = () => { const p = call('adm_bankPreview', [tok2, { bank: '우리은행', acct, rows: rows() }]); if (!p.ok) { console.log('FAIL preview ' + p.msg); process.exit(1); } p.rows.forEach((r) => { r.cat = '운영비'; r.status = '확인됨'; }); return call('adm_bankSave', [tok2, { rows: p.rows, bankName: '', opt: { learn: false, payCheck: false, deposit: false, expense: true } }]); };
const exp = () => J("stlRead_('stl_expense').map(function (x) { return [String(x.amt), String(x.memo)]; })");
let s = up(); let e = exp();
ok(s.ok && e.length === 3, '1 처음 올리면 지출 기록 3줄 (나온 것 ' + e.length + ')');
s = up(); e = exp();
ok(s.ok && !s.expense, '2 같은 파일을 다시 올리면 새 지출 0 (나온 것 ' + s.expense + ')');
ok(e.length === 3, '3 지출 기록은 그대로 3줄 (나온 것 ' + e.length + ')');
s = up(); e = exp();
ok(e.length === 3 && e.filter((x) => x[0] === '33000').length === 1 && e.filter((x) => x[0] === '44000').length === 1, '4 세 번째에도 그대로 · 같은 금액이 두 번 들어가지 않음');
ok(e.every((x) => x[1].indexOf('[통장:') === 0), '5 겹침 표시 모양은 예전 그대로');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
