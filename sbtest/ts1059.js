// (S1059) 품앗이 자동 줄이 일감의 캠프를 안 보고 건수를 세어, 받은 기사가 같은 날 다른 캠프의 같은 번호 노선(본인 노선)도 뛰면 그 건수까지 추가지급 · 맡긴 기사 공제에 들어가던 것
//  사용: node sbtest/ts1059.js <runner-allinone 폴더>   (머리는 ts791 차림 · 지어낸 아이디만)
const path = require('path'); const SB=__dirname+'/';
const { sbMakeStore } = require(SB+'store.js'), { sbMakeGas } = require(SB+'gas.js'), { engineSource, GAS_NAMES } = require(SB+'engine-build.js'), { sbMakeKDate } = require(SB+'kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const mk = (SRCDIR) => {
const SRC = path.join(SRCDIR, 'src');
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
['212A', '213A'].forEach((r) => call('adm_routeSave', [tok, { campId: C1, code: r }]));
const pr = (num, value, p) => ({ num, level: 2, value, p1: p[0], p2: p[1], p3: p[2], p4: p[3], p5: p[4] });
call('adm_priceSave', [tok, C1, [pr('212', 'A', [1000, 800, 850, 1050, 900]), pr('213', 'A', [1200, 950, 980, 960, 1000])]]);
const NM = { A: '기사A', B: '기사B', C: '기사C' };
Object.keys(NM).forEach((k, i) => call('adm_createDriver', [tok, { name: NM[k], loginId: k.toLowerCase() + 'drv01', driverType: ['고정', '백업', '고정'][i], phone: '010-4000-20' + (10 + i), schCampId: C1, baseRoute: ['212A', '', '213A'][i] }]));
const D = {}; call('adm_listDrivers', [tok]).rows.forEach((d) => { const k = Object.keys(NM).find((x) => NM[x] === d.name); if (k) D[k] = d.id; });
call('adm_pmCfg', [tok, { price: 1100, urgOn: false }]);
const row = (cid, route, d, qty, price) => ['배송', cid, route, d, '군포1캠프', '일반', '러너', qty, 0, price, 0, qty * price, 0, qty * price, 0];
const dates = []; for (let t = Date.parse('2026-10-26T00:00:00Z'); t <= Date.parse('2026-11-25T00:00:00Z'); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));
const month = (m) => { const SM = call('adm_stlMonth', [tok, m || '2026-11', true]); if(!SM.ok) console.log('month',SM.msg); const dv = (nm) => (SM.summary.drivers || []).find((x) => x.name === nm) || {}; const w = (k) => (SM.summary.warnings || []).find((x) => x.key === k); return { SM, dv, B: dv('기사B').yongPay || 0, C: dv('기사C').depDed || 0, A: dv('기사A').depDed||0, w }; };
return { S, call, ev, J, clock, tok, C1, D, row, dates, month };
};

const SRCDIR = process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const run = (other, ownDay) => {
  const b = mk(SRCDIR), call = b.call, tok = b.tok, D = b.D, row = b.row;
  call('adm_campSave', [tok, { name: '안양1캠프', rot: 'D1,D2' }]);
  const C2 = call('adm_routeAll', [tok]).camps.find((c) => c.name === '안양1캠프').id;
  call('adm_routeSave', [tok, { campId: C2, code: '213A' }]);
  call('adm_priceSave', [tok, C2, [{ num: '213', level: 2, value: 'A', p1: 1200, p2: 950, p3: 980, p4: 960, p5: 1000 }]]);
  b.clock('2026-11-20T21:00:00');
  const o1 = call('adm_pmCreate', [tok, { kind: '야간', campId: b.C1, price: 1100, pay: '러너 정산서', useId: '받는 기사 아이디', mode: 'confirm', toId: D.B, okLow: true, posterId: D.C, date: '2026-11-23', route: '213A' }]);
  const raw = [];
  b.dates.forEach((d) => {
    raw.push(row('adrv01', '212A', d, 150, 1000));
    if (d === '2026-11-23') { if (ownDay) raw.push(row('bdrv01', '213A', d, 170, 980)); } else raw.push(row('cdrv01', '213A', d, 170, 1200));
    if (other) { const r2 = row('bdrv01', '213A', d, 100, 980); r2[4] = other; raw.push(r2); }
  });
  b.clock('2026-11-27T10:00:00');
  const im = call('adm_stlImport', [tok, { month: '2026-11', round: 1, file: 't.xlsx', raw, loss: [] }]);
  const m = b.month();
  return { job: o1.ok, imp: im.ok, B: m.B, C: m.C, W: ((m.SM.summary.warnings || []).filter((w) => /^pm/.test(w.key)).map((w) => w.key)).join() };
};
const base = run('', true);
ok(base.job && base.imp && base.B === 170 * 120 && base.C === 170 * 120, '0 차림: 한 캠프만 뛴 날 = 170건 × 120 (추가 ' + base.B + ' · 공제 ' + base.C + ')');
const mix = run('안양1캠프', true);
ok(mix.B === 170 * 120, '1 다른 캠프의 같은 번호 노선 건수는 추가지급에 안 들어감: ' + mix.B + ' (기대 ' + 170 * 120 + ')');
ok(mix.C === 170 * 120, '2 맡긴 기사 공제에도 안 들어감: ' + mix.C);
ok(mix.B === mix.C, '3 추가지급 = 공제');
const only = run('안양1캠프', false);
ok(!only.B && !only.C && /pmNoPerf/.test(only.W), '4 일감 캠프에서는 안 뛰고 다른 캠프 본인 노선만 뛴 날 = 반영 안 함 + 「수행 없음」 알림: ' + only.B + ' ' + only.C + ' ' + only.W);
const sp = run('군포 1캠프', true);
ok(sp.B === 270 * 120, '5 같은 캠프(띄어 쓴 이름)는 그대로 합쳐 셈: ' + sp.B);
console.log(fail ? 'FAILED ' + fail : 'OK ' + pass); process.exit(fail ? 1 : 0);
