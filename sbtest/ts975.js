// (S975) 이관을 겹쳐 예약 · 취소: 순서 · 이어받는 날짜 · 다른 번호와 섞인 일감 · 옛 번호로 새로 올리기 · 회전별로 둘에게 다 맡긴 날 업로드
//  사용: node sbtest/ts975.js <runner-allinone 폴더>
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
// 1 723→209(먼저) · 209→210(나중): 나중 것부터 취소
mk('Q', '541AB'); { const id = post('Q', d5), a = MV(C1, '541', '641', d2), b = MV(C1, '641', '741', d4), m = jb(id), x = cancelMv(a), y = cancelMv(b), m2 = jb(id), z = cancelMv(a); rep(/^741AB/.test(m) && !x.ok && /641 → 군포1캠프 741/.test(x.msg) && y.ok && /^641AB/.test(m2) && z.ok && /^541AB/.test(jb(id)), '1 순서대로 취소', [m, x.msg, m2, jb(id)].join(' / ')); pact(id, 'cancel'); }
// 2 723A,209B 일감: 되돌리면 209B 는 그대로
mk('S', '551A,552B'); { const id = post('S', d4); take('X', id); call('adm_schIssueSave', [tok, { id: '', driverId: D.X, date: d4, end: d4, result: '물량조율', cut: '551A(D1),552B(D2)', kind: '물량조율', reason: 'r', pmJob: id }]); const cut = () => J("schIssues_().filter(function (x) { return x.pm; }).map(function (x) { return x.cut; })[0]");
  const a = MV(C1, '551', '552', d2), m = jb(id) + cut(); cancelMv(a); rep(/^552A,552B/.test(m) && /552A\(D1\),552B\(D2\)/.test(m) && /^551A,552B/.test(jb(id)) && cut() === '551A(D1),552B(D2)' && pmc('X', d4) === '군포1 551A,552B', '2 노선 하나씩 되돌림', m + ' → ' + jb(id) + cut() + pmc('X', d4)); J('schIssues_()').forEach((x) => call('adm_schIssueDel', [tok, x.id])); pact(id, 'cancel'); }
// 3 404→204 (나중 날짜) 를 먼저 · 204→304 (앞 날짜) 를 나중에 등록
mk('U', '561A'); mk('V', '562A'); { setc('U', d6, '561A'); const u = post('U', d5), v = post('V', d5), v2 = post('V', d3); MV(C1, '561', '562', d4); const c0 = cell(D.U, d6); MV(C1, '562', '563', d2); rep(/^562A/.test(jb(u)) && /^563A/.test(jb(v)) && /^563A/.test(jb(v2)) && cell(D.U, d6) === c0 && c0 === '562A', '3a 이어받은 기사 것은 그대로', [jb(u), jb(v), jb(v2), cell(D.U, d6)].join(' '));
  ev("(function () { writeFields_(SH.PJOB, findRow_(SH.PJOB, 'id', '" + v2 + "'), { route: '562A' }); pmTouch_(); return 1; })()"); call('adm_rcMoveFix', [tok, false]); rep(/^562A/.test(jb(u)) && /^563A/.test(jb(v2)) && cell(D.U, d6) === '562A', '3b 다시 맞추기: 이어받기 전날까지만', [jb(u), jb(v2)].join(' ')); }
// 4 두 번호를 같은 캠프로 하나씩 이관
mk('G', '571D,572AB'); { const id = post('G', d4), a = MV(C1, '571', '671', d2, C2), m = jb(id), b = MV(C1, '572', '672', d2, C2); rep(/^571D,572AB/.test(m) && /다른 번호도 같은 캠프로/.test(a.warnings.join()) && /^671D,672AB\|\|강서1/.test(jb(id)), '4 둘째 이관 때 같이 바뀜', m + ' → ' + jb(id)); }
// 5 이관 뒤 날짜를 옛 번호로 새로 올리면 막음 · 그 전날은 됨
mk('H', '581AB'); { MV(C1, '581', '681', d4); const cr = (d) => call('adm_pmCreate', [tok, { posterId: D.H, date: d, kind: '야간', campId: C1, route: '581A', price: 1100, time: '20:00', pay: '러너 정산서', okLow: true }]), a = cr(d5), b = cr(d3); rep(!a.ok && /681/.test(a.msg) && b.ok, '5 옛 번호 안내', a.msg); }
// 6 회전별로 둘에게 나눠 다 맡겼는데 칸이 남은 날 → 업로드에서 빠짐 · 한 회전만이면 남음
{ const add = (n, rt, who) => ev("(function () { appendObj_(SH.PJOB, { id: 'JR" + n + "', posterId: '" + D.P + "', poster: 'P', kind: '야간', date: '" + d6 + "', campId: '" + C1 + "', camp: '군포1캠프', area: '군포1캠프', price: 1100, createdAt: nowText_(), status: PST.DONE, route: '527AB', rot: '" + rt + "', acceptedId: '" + D[who] + "', accepted: 'x' }); pmTouch_(); return 1; })()");
  setc('P', d6, '527AB'); add(1, '527A,527B(D1)', 'W'); const a = up('P', d6); add(2, '527B(D2,F3)', 'Z'); rep(a === '527AB' && up('P', d6) === '', '6 합쳐서 봄', a + ' → 「' + up('P', d6) + '」'); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
