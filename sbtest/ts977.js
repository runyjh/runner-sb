// (S977) 4차 검토 지적: 회전 덧붙인 칸 · 러너 이름 일감 · 같이 옮긴 번호 · 거쳐 간 번호 다시 맞추기 · 회전 짝 · 코드 추가 · 취소 뒤 남은 일감 · 섞어 맡긴 날
//  사용: node sbtest/ts977.js <runner-allinone 폴더>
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
// 1 받은 기사 칸에 회전을 덧붙인 날
mk('Q', '541A'); { const id = post('Q', d4); take('X', id); const PX = "'" + D.X + "'";
  ev("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); v.forEach(function (x, i) { if (String(x[0]) === SCH_PM_PREFIX + " + PX + ") sh.getRange(i + 1, h.dates['" + d4 + "'] + 1).setValue('군포1 541A (D1)'); }); return 1; })()");
  const a = MV(C1, '541', '641', d2); call('adm_schedule', [tok, d4]); const m = pmc('X', d4); cancelMv(a); rep(m === '군포1 641A (D1)' && pmc('X', d4) === '군포1 541A (D1)', '1 덧붙인 회전 그대로 번호만', m + ' → ' + pmc('X', d4)); pact(id, 'cancel'); }
// 2 이어받는 이관을 등록한 뒤 러너 이름으로 올린 일감
mk('U', '561A'); mk('V', '562A'); { const o0 = office(d6, '562A'), i0 = last(); MV(C1, '561', '562', d4); clock('2026-11-20T10:50:30'); const o1 = office(d6, '562A'), i1 = last(); MV.n = 11; MV(C1, '562', '563', d2); rep(o0.ok && /^563A/.test(jb(i0)) && (!o1.ok || (i1 !== i0 && /^562A/.test(jb(i1)))), '2 나중에 올린 것은 그대로', [o1.ok, o1.msg, jb(i0), jb(i1)].join(' ')); }
clock('2026-11-20T11:00:00'); MV.n = 0; const M2 = (c, n, to, d, c2) => { clock('2026-11-20T11:' + (10 + (M2.n = (M2.n || 0) + 1)) + ':00'); return mv(c, n, to, d, c2); };
// 3 두 번호를 같이 옮긴 품앗이: 첫 이관 취소는 막고 순서 안내
mk('G', '571D,572AB'); { const id = post('G', d4), a = M2(C1, '571', '671', d2, C2), b = M2(C1, '572', '672', d2, C2), m = jb(id), x = cancelMv(a), y = cancelMv(b), z = cancelMv(a); rep(/^671D,672AB/.test(m) && !x.ok && /572/.test(x.msg) && y.ok && z.ok && /^571D,572AB\|\|군포1/.test(jb(id)), '3 순서 안내', [m, x.msg, jb(id)].join(' / ')); }
// 4 거쳐 간 번호: 723→209(앞) · 209→210(뒤) 뒤에 옛 번호로 남은 칸을 다시 맞추기
mk('H', '581A'); { M2(C1, '581', '681', d2); M2(C1, '681', '781', d4); setc('H', d5, '681A'); const o = cell(D.H, d5); call('adm_rcMoveFix', [tok, false]); const cr = office(d5, '681A'); rep(o === '681A' && cell(D.H, d5) === '781A' && !cr.ok && /781/.test(cr.msg), '4 둘째 이관도 맞춤 · 옛 번호 막음', cell(D.H, d5) + ' ' + cr.msg); }
// 5 723A(D1),209A(D2) 의 이슈 되돌리기
mk('S', '551A,552A'); { const id = post('S', d4); ev("(function () { writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + id + "'), { rot: '551A(D1),552A(D2)' }); pmTouch_(); return 1; })()"); take('Y', id); call('adm_schIssueSave', [tok, { id: '', driverId: D.Y, date: d4, end: d4, result: '물량조율', cut: '551A(D1),552A(D2)', kind: '물량조율', reason: 'r', pmJob: id }]); const cut = () => J("schIssues_().filter(function (x) { return x.pm && x.pm.j === '" + id + "'; }).map(function (x) { return x.cut; })[0]");
  const c0 = cut(), a = M2(C1, '551', '552', d2), m = cut(); cancelMv(a); rep(c0 && cut() === c0 && m !== c0, '5 회전 짝', [c0, m, cut()].join(' → ')); }
// 6 이관 전에 올린 두 번호 일감에 다른 번호 코드만 더함
{ const f = { campId: C1, route: '404D,405A', date: d5 }; mk('K', '591D,592AB'); const id = post('K', d5); ev("(function () { writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + id + "'), { route: '591D,592A' }); pmTouch_(); return 1; })()"); M2(C1, '591', '691', d4, C2); const j = J("pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]"), r = (rt) => call('api_pmSave', [T.K, { id: id, date: d5, kind: j.kind, campId: j.campId, route: rt, price: j.price, time: j.time || '20:00', pay: j.pay, area: j.area, pick: j.pick }]), a = r('591D,592AB'); rep(!/691/.test(a.msg || '') , '6 코드 추가는 안 막음', JSON.stringify(a).slice(0, 160)); pact(id, 'cancel'); }
// 7 예약 뒤 러너 이름으로 새 번호를 올리고 취소하면 알림
mk('N', '601A'); { const a = M2(C1, '601', '701', d2), o = office(d5, '701A'), x = cancelMv(a); rep(o.ok && x.ok && x.jobLeft.length === 1 && /701A/.test(x.jobLeft[0]), '7 남은 일감 알림', JSON.stringify([o.msg, x.jobLeft])); }
// 8 노선째 + 회전 일부로 나눠 다 맡긴 날 · 캠프가 다르면 따로
{ const add = (n, route, rt, who, c) => ev("(function () { appendObj_(SH.PJOB, { id: 'JR" + n + "', posterId: '" + D.P + "', poster: 'P', kind: '야간', date: '" + d6 + "', campId: '" + (c || C1) + "', camp: '" + (c ? '강서1캠프' : '군포1캠프') + "', price: 1100, createdAt: nowText_(), status: PST.DONE, route: '" + route + "', rot: '" + rt + "', acceptedId: '" + D[who] + "', accepted: 'x' }); pmTouch_(); PM_GAVE_ = null; return 1; })()");
  setc('P', d6, '527AB'); add(1, '527A', '', 'W'); const a = up('P', d6); add(3, '527B', '', 'W', C2); const b = up('P', d6); add(2, '527B', '527B(D1,D2,F3)', 'Z'); rep(a === '527AB' && b === '527AB' && up('P', d6) === '', '8 섞어 맡긴 날', [a, b, up('P', d6)].join('|')); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
