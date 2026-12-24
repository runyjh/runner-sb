// (S954) 라우트에 회전을 적은 품앗이(530AB(D2)) 확정 때 맡긴 기사가 하루 휴무로 바뀌던 것 · 남은 회전을 맡기면 물량조율 이슈 사유가 지워지던 것
//  사용: node sbtest/ts954.js   (ENG=<폴더> 를 주면 그 폴더의 engine.js 로)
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
  const all = await ev("JSON.stringify(readAll_(SH.DRIVERS).filter(function(o){return o.status===ST.ACTIVE&&/^\\d{3}[A-Z]+$/.test(o.baseRoute)&&!titleOf_(o)&&!o.workerId}).map(function(o){return {id:o.id,name:o.name,b:o.baseRoute,c:o.schCamp,cid:o.schCampId}}))");
  const tn = await ev('JSON.stringify([schSheet_().getName(),schIssueSheet_().getName()])');
  const rows = (n) => { const u = [...D.tabs.values()].filter((t) => t.tab === n && /sch/i.test(t.book)).map((t) => t.uid); return [...D.rows.values()].filter((r) => u.includes(r.tab_uid)).sort((a, b) => a.pos - b.pos).map((r) => r.cells); };
  const DAY = '2027-01-05';
  const cell = (id) => { const L = rows(tn[0]), h = L[0], i = h.findIndex((x) => String(x).slice(0, 10) === DAY), r = L.find((x) => x[h.indexOf('행ID')] === id); return (r && r[i]) || ''; };
  const mine = async (id) => (await ca('adm_issueList', { from: '2026-12-01', to: '2027-02-01' })).issues.filter((x) => x.driverId === id && x.date === DAY);
  const [p, q] = [all[0], all[9]], pmCell = () => cell('PM' + q.id);
  const mk = async (rt) => { const r = await ca('adm_pmCreate', { posterId: p.id, date: DAY, kind: '야간', campId: p.cid, route: rt, price: '1100', mode: 'confirm', toId: q.id, okLow: 1 }); if (!r.ok) console.log('   ', r.msg); return r.id || (r.job && r.job.id); };
  await ca('adm_schWeek', DAY); await ca('adm_schSave', [{ row: p.id, date: DAY, value: '출근', old: '' }]);
  let id = await mk(p.b + '(D2)');
  ok(pmCell().endsWith(p.b + '(D2)') && cell(p.id).replace(/\s/g, '') === p.b + '(D1)', '1 D2 만 맡기면 맡긴 기사 칸에는 D1 이 남음 「' + cell(p.id) + '」');
  await ca('adm_pmAction', id, 'cancel', ''); ok(cell(p.id) === '출근' && !pmCell(), '2 취소하면 원래대로 「' + cell(p.id) + '」');
  id = await mk(p.b + '(D1,D2)'); ok(cell(p.id) === '휴무', '3 전 회전을 적어 맡기면 휴무 「' + cell(p.id) + '」'); await ca('adm_pmAction', id, 'cancel', '');
  // 물량조율(D2 뺌 · 사유 적음) 날 남은 D1 을 맡겨도 이슈 그대로
  await ca('adm_schSave', [{ row: p.id, date: DAY, value: p.b + ' (D1)', old: '출근' }]);
  const x = (await mine(p.id))[0]; await ca('adm_schIssueSave', { id: x.id, driverId: p.id, date: DAY, end: '', result: '물량조율', cut: 'D2', kind: '차량고장', reason: '직접 적은 사유', sub: '', subWho: '', force: true });
  const same = async () => { const L = await mine(p.id); return L.length === 1 && L[0].id === x.id && L[0].reason === '직접 적은 사유'; };
  id = await mk(p.b + '(D1)'); ok(cell(p.id) === '휴무' && await same(), '4 남은 회전을 맡겨 휴무가 돼도 사유 적은 이슈 그대로');
  await ca('adm_pmAction', id, 'cancel', ''); ok(cell(p.id).replace(/\s/g, '') === p.b + '(D1)' && await same(), '5 품앗이를 취소해도 그대로');
  console.log(bad ? 'FAIL ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
