// (S952) 이슈 저장 · 고침 · 지움 때 스케줄 칸과 이슈가 어긋나던 것
//  사용: node sbtest/ts952.js   (ENG=<폴더> 를 주면 그 폴더의 engine.js 로)
const fs = require('fs'), path = require('path');
process.chdir(__dirname);
const { makeFakeDb } = require('./fake-db.js'), { seed } = require('./seed-big.js');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
(async () => {
  const fdb = makeFakeDb({ lag: 0 }), D = fdb.DB; fdb.seed(seed.S);
  const m = new Function(fs.readFileSync(path.join(process.env.ENG || '..', 'engine.js'), 'utf8') + '\n;return { sbMakeServer, sbMakeKDate, __ENGINE, __GAS_NAMES };')();
  const KD = m.sbMakeKDate(); KD.__setClock(() => Date.parse('2026-12-24T10:00:00+09:00'));
  const c = m.sbMakeServer({ engine: m.__ENGINE, gasNames: m.__GAS_NAMES, db: { sync: fdb.sync, commit: fdb.commit, cachePut: fdb.cachePut, perf: async () => {} }, storage: fdb.storage, secrets: {}, Date: KD });
  const un = (r) => { const o = r.out === undefined ? r : r.out; return typeof o === 'string' ? JSON.parse(o) : o; };
  const lg = un(await c.call('', ['boss', '', true], 'login'));
  const ca = async (f, ...a) => un(await c.call(f, [lg.token, ...a])), ev = async (s) => un(await c.call('', [s], 'eval'));
  const all = await ev("JSON.stringify(readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]+$/.test(o.baseRoute)&&!titleOf_(o)&&!o.workerId}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCamp}}))");
  const tn = await ev('JSON.stringify([schSheet_().getName(),schIssueSheet_().getName()])');
  const rows = (n) => { const u = [...D.tabs.values()].filter((t) => t.tab === n && /sch/i.test(t.book)).map((t) => t.uid); return [...D.rows.values()].filter((r) => u.includes(r.tab_uid)).sort((a, b) => a.pos - b.pos).map((r) => r.cells); };
  const DAY = '2027-01-05';
  const cell = (id) => { const L = rows(tn[0]), h = L[0], i = h.findIndex((x) => String(x).slice(0, 10) === DAY), r = L.find((x) => x[h.indexOf('행ID')] === id); return (r && r[i]) || ''; };
  const snap = () => JSON.stringify(rows(tn[0]).slice(1).map((r) => r.map((x) => x || '').join('|').replace(/\|+$/, '')).sort());
  const iss = () => rows(tn[1]).slice(1).filter((r) => r[0]).length;
  const mine = async (id) => (await ca('adm_issueList', { from: '2026-12-01', to: '2027-02-01' })).issues.filter((x) => x.driverId === id && x.date === DAY);
  const T = all.slice(0, 6), other = (d, n) => all.filter((x) => x.c !== d.c && x.id !== d.id)[n];
  const sv = (d, o) => ca('adm_schIssueSave', Object.assign({ id: '', driverId: d.id, date: DAY, end: '', kind: '질병', reason: '시험', cut: '', sub: '', subWho: '', force: true }, o));
  // 1 만들고 → 대체 넣어 고치고 → 지우면 칸과 이슈 수가 처음 그대로
  let n1 = 0; const s0 = snap(), i0 = iss();
  for (const d of T) for (const [a, b] of [['물량조율', '노쇼'], ['물량조율', '미입차'], ['병가', '노쇼']]) {
    const w = other(d, 0); let r = await sv(d, { result: a, cut: a === '물량조율' ? 'D1,D2' : '' });
    if (!r.ok) { n1++; console.log('  ', r.msg); continue; }
    r = await sv(d, { id: r.issue.id, result: b, sub: '품앗이', subWho: w.name });
    for (let g = 0; g < 4; g++) { const L = await mine(d.id); if (!L.length) break; for (const x of L) await ca('adm_schIssueDel', x.id); }
    if (snap() !== s0 || iss() !== i0) { n1++; console.log('   ' + a + '→' + b, '칸 「' + cell(d.id) + '」', '이슈', i0, iss()); }
  }
  ok(n1 === 0, '1 이슈를 고친 뒤 지우면 스케줄 칸 · 이슈가 처음 그대로 (어긋남 ' + n1 + ' / 18)');
  // 2 물량조율(대체 = 우리 기사 / 회전 전부) 이슈가 같은 날 다른 기사 칸을 고쳐도 그대로
  let n2 = 0;
  for (const d of T) for (const o of [{ cut: d.b, sub: '품앗이', subWho: other(d, 0).name }, { cut: d.b.slice(0, 4) }]) {
    const r = await sv(d, Object.assign({ result: '물량조율' }, o)); if (!r.ok) { n2++; console.log('  ', r.msg); continue; }
    const q = other(d, 1), was = cell(q.id);
    await ca('adm_schSave', [{ row: q.id, date: DAY, value: was === q.b ? '휴무' : q.b, old: was }]);
    const L = await mine(d.id); if (!L.some((x) => x.id === r.issue.id && x.result === '물량조율' && x.reason === '시험')) { n2++; console.log('   사라짐', JSON.stringify(o)); }
    await ca('adm_schSave', [{ row: q.id, date: DAY, value: was, old: was === q.b ? '휴무' : q.b }]);
    for (const x of await mine(d.id)) await ca('adm_schIssueDel', x.id);
  }
  ok(n2 === 0, '2 물량조율 이슈는 같은 날 다른 기사 칸을 고쳐도 그대로 (사라짐 ' + n2 + ' / 12)');
  console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
