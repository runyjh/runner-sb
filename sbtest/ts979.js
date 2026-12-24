// (S979) 5차 검토 지적: 다른 캠프 같은 코드 업로드 · 두 번 바뀌는 러너 일감 · 같은 날 거쳐 간 번호 · 회전 일부 짝 · 노선 하나만 사라진 알림 · 같은 캠프 취소 순서 · 두 줄 칸
//  사용: node sbtest/ts979.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];


const MV = (c, n, to, d, c2) => { clock('2026-11-20T10:' + (40 + (MV.n = (MV.n || 0) + 1)) + ':00'); return mv(c, n, to, d, c2); };

const office = (d, rt, c) => call('adm_pmCreate', [tok, { posterId: 'RUNNER', date: d, kind: '야간', campId: c || C1, route: rt, price: 1100, time: '20:00', pay: '러너 정산서', okLow: true }]);
const last = () => J("(function () { const L = pmData_().jobs.slice().sort(function (a, b) { return a._row - b._row; }); return L[L.length - 1].id; })()");

let nn = 0; const M2 = (c, n, to, d, c2) => { clock('2026-11-20T11:' + (10 + ++nn) + ':00'); return mv(c, n, to, d, c2); };
const wr = (id, o) => ev("(function () { writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + id + "'), " + JSON.stringify(o) + "); pmTouch_(); return 1; })()");
// 1 다른 캠프의 같은 코드를 맡긴 날
{ const add = (n, route, c) => ev("(function () { appendObj_(SH.PJOB, { id: 'JR" + n + "', posterId: '" + D.P + "', poster: 'P', kind: '야간', date: '" + d6 + "', campId: '" + c + "', camp: '" + (c === C2 ? '강서1캠프' : '군포1캠프') + "', price: 1100, createdAt: nowText_(), status: PST.DONE, route: '" + route + "', rot: '', acceptedId: '" + D.W + "', accepted: 'x' }); pmTouch_(); PM_GAVE_ = null; return 1; })()");
  setc('P', d6, '527A(D1)'); add(1, '527A,530C', C2); const a = up('P', d6); setc('P', d6, '강서1 527A(D1)'); const b = up('P', d6); setc('P', d6, '527A(D1)'); add(2, '527A', C1); rep(a === '527A(D1)' && b === '' && up('P', d6) === '', '1 칸의 캠프 것만', JSON.stringify([a, b, up('P', d6)])); }
// 2 러너 일감 404A → 204A 로 바뀐 뒤 더 이른 204→304
mk('U', '561A'); mk('V', '562A'); { office(d6, '561A'); const i = last(); M2(C1, '561', '562', d4); const m = jb(i); M2(C1, '562', '563', d2); rep(/^562A/.test(m) && /^562A/.test(jb(i)), '2 두 번 안 바뀜', m + ' → ' + jb(i)); }
// 3 같은 날 723→209 · 209→210
mk('H', '581A'); { M2(C1, '581', '681', d2); M2(C1, '681', '781', d2); setc('H', d5, '681A'); call('adm_rcMoveFix', [tok, false]); const cr = office(d5, '681A'); rep(cell(D.H, d5) === '781A' && !cr.ok && /781/.test(cr.msg), '3 같은 날도 맞춤', cell(D.H, d5) + ' ' + cr.msg); }
// 4 회전이 일부만 겹치는 이슈
mk('S', '551A,552A'); { const id = post('S', d4); wr(id, { rot: '551A(D1),552A(D2,F3)' }); take('Y', id); call('adm_schIssueSave', [tok, { id: '', driverId: D.Y, date: d4, end: d4, result: '물량조율', cut: '552A(D2)', kind: '물량조율', reason: 'r', pmJob: id }]); const cut = () => J("schIssues_().filter(function (x) { return x.pm && x.pm.j === '" + id + "'; }).map(function (x) { return x.cut; })[0]");
  const c0 = cut(), a = M2(C1, '551', '552', d2), m = jb(id); cancelMv(a); rep(/552A\(D1\)/.test(m) && c0 === '552A(D2)' && cut() === c0 && /551A\(D1\),552A\(D2,F3\)/.test(jb(id)), '4 회전 일부', [c0, m, cut(), jb(id)].join(' → ')); }
// 5 같은 번호의 다른 노선은 살아 있는데 새 노선만 사라짐
mk('N', '601A'); { const a = M2(C1, '601', '552', d2), o = office(d5, '601A'); const x = J("(function () { return 1; })()"); const b = office(d5, '552A'), i = last(); wr(i, { route: '552Z' }); const y = cancelMv(a); rep(y.ok && (y.jobLeft || []).some((q) => /552Z/.test(q)), '5 노선 하나씩 봄', JSON.stringify(y.jobLeft)); }
// 6 같은 캠프로 두 번호: 첫 이관부터 취소하면 순서 안내 · 순서대로면 처음대로 (칸 · 품앗이)
mk('G', '571D,572AB'); { setc('G', d5, '571D,572AB (D1)'); const id = post('G', d4), a = M2(C1, '571', '671', d2), b = M2(C1, '572', '672', d2), m = jb(id) + cell(D.G, d5), x = cancelMv(a), y = cancelMv(b), z = cancelMv(a); rep(/^671D,672AB.*671D,672AB \(D1\)$/.test(m) && !x.ok && /672/.test(x.msg) && y.ok && z.ok && /^571D,572AB/.test(jb(id)) && cell(D.G, d5) === '571D,572AB (D1)', '6 순서 안내', [m, x.msg, jb(id), cell(D.G, d5)].join(' → ')); }
// 7 받은 칸이 두 줄
mk('Q', '541C'); mk('K', '641C'); { const p = post('Q', d5), q = post('K', d5); take('X', p); ev("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + q + "'), { status: PST.DONE, acceptedId: '" + D.X + "', accepted: 'x' }); pmTouch_(); v.forEach(function (x, i) { if (String(x[0]) === SCH_PM_PREFIX + '" + D.X + "') sh.getRange(i + 1, h.dates['" + d5 + "'] + 1).setValue('군포1 641C (D2)\\n군포1 541C (D1)'); }); return 1; })()");
  const c0 = pmc('X', d5), a = M2(C1, '541', '641', d2), m = pmc('X', d5); cancelMv(a); rep(/641C \(D2\)\n군포1 641C \(D1\)/.test(m) && pmc('X', d5) === c0, '7 바꾼 그 줄만', JSON.stringify([c0, m, pmc('X', d5)])); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
