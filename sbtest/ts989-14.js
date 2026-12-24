// (S989-12 · 14) 자금배분의 가불 상환 · 회전 일부만 맡은 노선의 품앗이 · 같은 칸에 두 관리자가 넣은 노선변경
//  사용: node sbtest/ts989-14.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8');
eval(base71.slice(base71.indexOf('const src = '), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, '$1var '));
let bad9 = 0; const ck = (n, c, x) => { console.log((c ? 'OK ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad9++; };
mk('U', '561A'); mk('V', '562A');
const cellU = (k, d) => J("(function () { const h = schHeader_(), r = schSheet_().getDataRange().getValues().filter(function (r) { return r[h.fixed['행ID']] === '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const e1 = DAYS[2], e2 = DAYS[3], e3 = DAYS[4], givez = (d) => call('api_pmGive', [T.U, { date: d, codes: [], price: 1100, pick: '선착순' }]);
const jr = (id) => J("readAll_(SH.PJOB).filter(function (j) { return j.id === '" + id + "'; }).map(function (j) { return j.route; })[0]");
setc('U', e1, '561A(D1)'); setc('U', e2, '561A'); let g = givez(e1); const r1 = g.ok && jr(g.ids[0]); const c0 = cellU('U', e1);
const ap = g.ok ? take('X', g.ids[0]) || {} : {}; const c1 = cellU('U', e1);
ck('1 「561A(D1)」을 맡은 날은 그 회전만 올라감', r1 === '561A(D1)', { r1, m: g.msg });
ck('2 받으면 맡긴 칸은 쉼', /휴무/.test(c1), { c0, c1, m: ap.msg });
const pmRow = J("(function () { const h = schHeader_(); return schSheet_().getDataRange().getValues().filter(function (r) { return String(r[h.fixed['행ID']]).indexOf('" + D.X + "') >= 0; }).map(function (r) { return String(r[h.dates['" + e1 + "']] || ''); }).join('|'); })()");
ck('3 받은 기사 줄에도 그 회전', /561A ?\(D1\)/.test(pmRow), pmRow);
if (g.ok) call('adm_pmAction', [tok, g.ids[0], 'cancel', '']); ck('4 취소하면 처음 칸으로', cellU('U', e1) === c0, { c0, now: cellU('U', e1) });
g = givez(e2); ck('5 회전을 안 적은 노선은 예전처럼', g.ok && jr(g.ids[0]) === '561A', g.msg);
const js = { kind: '야간', date: e3, campId: C1, route: '561A', price: '1100', time: '', area: '', qty: '', okLow: true, okUrg: true }; setc('U', e3, '561A(D1,D2)');
const s1 = call('api_pmSave', [T.U, js]); ck('6 일감 올리기 화면으로도 내 회전만', s1.ok && jr(s1.id || s1.ids[0]) === '561A(D1,D2)', { m: s1.msg, r: s1.ok && jr(s1.id) });
{ const x7 = call('api_pmSave', [T.U, Object.assign({}, js, { id: g.ids[0], date: e2, route: '561A(D1)' })]); ck('7 고칠 때 회전 하나로 못 줄임', !x7.ok && /통째/.test(x7.msg), x7.msg || x7); }
// 8 같은 칸에 두 관리자가 다른 노선변경
setc('V', e3, '휴무'); const old = '휴무', a1 = call('adm_schSave', [tok, [{ row: D.V, date: e3, value: '노선변경 551A', old }]]), a2 = call('adm_schSave', [tok, [{ row: D.V, date: e3, value: '노선변경 551B', old }]]);
const rr = J("rcRows_().filter(function (c) { return c.driverId === '" + D.V + "' && c.date === '" + e3 + "'; }).map(function (c) { return c.toRoute; })");
ck('8 나중 관리자에게 충돌로 알림', a1.ok && a2.ok && a2.conflicts.length === 1 && rr.join() === '551A', { rr, c: a2.conflicts, m: a1.msg });
const a3 = call('adm_schSave', [tok, [{ row: D.V, date: e3, value: '노선변경 551B', old: '출근' }]]); ck('9 바뀐 것을 보고 다시 넣으면 됨', a3.ok && !a3.conflicts.length, a3.conflicts);
// 10 자금배분: 실입금 +1000만 · −131만(가불 500만 상계) → 상환 369만 · 기사정산금 1000만 (합계는 같음)
const F10 = J("(function () { stlAppend_('stl_advance', [{ name: 'x', acct: 'd1', date: '2026-11-01', amt: '5000000', due: '2026-12-10', paid: '', memo: '', bank: '운영' }]); var L = stlRead_('stl_advance'), rw = L[L.length - 1]._row; stlResult_ = function () { return { summary: { total: { net: 8690000 }, company: { invTotal: 50000000 }, drivers: [{ id: 'a', net: 10000000 }, { id: 'b', net: -1310000 }], dates: {}, advAuto: [{ row: rw, id: 'b', amt: 5000000 }] }, slips: {} }; }; var o = {}; stlFund_('2026-11').items.forEach(function (x) { o[String(x.key).split('|')[0]] = x.plan; }); return o; })()");
ck('10 자금배분도 실제 뗀 가불만 상환', F10.driver === 10000000 && F10.advance === 3690000, F10);
const F11 = J("(function () { var L = stlRead_('stl_advance'), rw = L[L.length - 1]._row, li = function (n) { return { lines: [{ name: '가불금 상환', side: '차감', amt: n }] }; }; stlResult_ = function () { return { summary: { total: { net: 2000000 }, company: { invTotal: 50000000 }, drivers: [{ id: 'a', net: 1000000 }, { id: 'b', net: 1000000 }], dates: {}, advAuto: [{ row: rw, id: 'b', amt: 50000 }] }, slips: { a: li(100000), b: li(50000) } }; }; return stlFund_('2026-11').items.filter(function (x) { return String(x.key).indexOf('advance') === 0; }).reduce(function (s, x) { return s + x.plan; }, 0); })()");
ck('11 가불금 표에 없는 수기 상환도 자금배분에', F11 === 150000, F11);
console.log(bad9 ? '■ 실패 ' + bad9 : '■ 모두 통과'); process.exit(bad9 ? 1 : 0);
