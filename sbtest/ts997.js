// (S997) 기사앱 프레시백: 백업 기사(기본노선 없음)의 예상 금액 — 노선 번호가 바뀐 정산기간에는 새 번호로 탄 날만 곱하던 것 (입차 일수 표시는 옛 번호 날까지 합침)
//  사용: node sbtest/ts997.js <runner-allinone 폴더>
const path = require('path');
const T = __dirname + '/';
const { sbMakeStore } = require(T + 'store.js'), { sbMakeGas } = require(T + 'gas.js'), { engineSource, GAS_NAMES } = require(T + 'engine-build.js'), { sbMakeKDate } = require(T + 'kdate.js');
Object.assign(global, { sbMakeStore, sbMakeGas });
const mkH = function (dir, now) {
  const SRC = path.join(dir, 'src');
  const E = engineSource(SRC), F = new Function(...E.params, E.code), KDate = sbMakeKDate();
  const S = sbMakeStore(); S.DateCls = KDate;
  const G = sbMakeGas(S, { Date: KDate, ext: () => ({ code: 0, err: 'x', text: '' }) });
  ['main', 'sch', 'stl'].forEach((b) => S.newTab(S.book(b), '시트1'));
  Object.assign(S.props, { DB_ID: 'main', SCH_DB_ID: 'sch', STL_DB_ID: 'stl', FS_OFF: '1', ENC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', MAC_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAE=', PEPPER: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAI=' });
  const fresh = () => F.apply(null, [{}].concat(GAS_NAMES.map((n) => G[n])));
  const call = (fn, args) => JSON.parse(fresh().doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
  const ev = (src) => fresh().__sbEval(src);
  const J = (src) => JSON.parse(ev('JSON.stringify(' + src + ')'));
  const at = (kst) => KDate.__setClock(() => Date.parse(kst + '+09:00'));
  at(now || '2026-12-22T09:00:00');
  fresh().ensureColumns_();
  ev("appendObj_(SH.ADMINS, { id: 'A1', loginId: 'boss', name: '대표', status: AST.ACTIVE, createdAt: nowText_() }); schSheet_(); 1");
  const tok = fresh().__sbLogin('boss', true).token;
  return { call, ev, J, at, tok, S, fresh };
};

const H = mkH(process.argv[2], '2026-12-10T09:00:00'); const { call, ev, J, at, tok } = H;
call('adm_campSave', [tok, { name: '가나1캠프', rot: 'D1,D2' }]);
const C = {}; call('adm_routeAll', [tok]).camps.forEach((c) => { C[c.name] = c.id; }); const cid = C['가나1캠프'];
call('adm_routeSave', [tok, { campId: cid, code: '723AB' }]);
call('adm_createDriver', [tok, { name: '기사백업', loginId: 'bak01', driverType: '백업', phone: '010-2000-3003', schCampId: cid, baseRoute: '백업' }]);
const id = call('adm_listDrivers', [tok]).rows[0].id;
call('adm_fbSet', [tok, { drvOn: true }]);
const days = []; for (let d = 11; d <= 20; d++) days.push('2026-12-' + d);
call('adm_schSave', [tok, days.map((d) => ({ row: id, date: d, value: '723A', old: '' }))]);
call('adm_fbSave', [tok, { file: 'fb.xlsx', blocks: [{ kind: '누적', from: '2026-11-26', to: '2026-12-20', rows: [{ camp: '가나1', code: '723A', wave: 'D1', f1pct: '97', f1: 'Y', f2pct: '80', f2: 'Y' }] }] }]);
const run = (label) => { const r = JSON.parse(ev("(function () { routeVolumesLinked_ = function () { return { vol: { '가나1|723A': { avg: 100 }, '가나1|209A': { avg: 100, from: '가나1|723A' } }, months: [] }; }; return JSON.stringify(api_myFb(createSession_('" + id + "', true).token)); })()")); const x = (r.routes || [])[0] || {}; console.log(label, '노선', x.code, '· 입차', x.ranDays + '일 · 예상 금액 계산에 쓴 일수', x.vol && x.vol.days, '· 예상', x.est); return x; };
at('2026-12-21T09:00:00'); const a = run('이관 전 (12/21)');
call('adm_rcMove', [tok, { fromCampId: cid, fromNum: '723', toCampId: cid, toNum: '209', date: '2026-12-22' }, false]);
at('2026-12-22T00:10:00'); ev('rcApplyDue_(); 1');
call('adm_schSave', [tok, ['2026-12-22', '2026-12-23'].map((d) => ({ row: id, date: d, value: '209A', old: '' }))]);
at('2026-12-23T20:00:00'); const b = run('이관 뒤 (12/23)');
const bad = [], rep = (good, m) => { if (!good) bad.push(m); console.log((good ? '정상 ' : '문제 ') + m); };
rep(a.ranDays === 10 && a.vol && a.vol.days === 10 && a.est > 0, '1 이관 전: 10일 · 예상 금액 있음 ' + a.est);
rep(b.code === '209A' && b.ranDays === 12, '2 이관 뒤: 새 번호 · 입차 12일 ' + b.code + ' ' + b.ranDays);
rep(b.vol && b.vol.days === 12, '3 예상 금액도 12일치 (예전: 2일치) ' + (b.vol && b.vol.days));
rep(b.est === Math.round(a.est / 10 * 12), '4 예상 금액 = 하루치 × 12 ' + b.est);
console.log(bad.length ? '문제 ' + bad.length + '가지' : '모두 정상 (4)'); process.exit(bad.length ? 1 : 0);
