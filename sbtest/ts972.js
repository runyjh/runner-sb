// (S972) 이관하면 이미 올라온 품앗이 일감의 번호도 새 번호로 (받은 기사 품앗이 줄 · 이슈까지) · 취소하면 되돌림 · 회전만 맡긴 날의 업로드 · 회전 늘리기 겹침
//  사용: node sbtest/ts972.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];
// 1 번호가 둘인 기사가 칸에 글자로 적어 둔 날
mk('Q', '541D,542C'); { setc('Q', d4, '541D,542C'); const id = post('Q', d4), r = mv(C1, '541', '641', d2); rep(jb(id).indexOf('641D,542C|') === 0 && (r.jobFix || []).length === 1, '1a 일감 번호도 같이 바뀜', jb(id) + ' ' + JSON.stringify(r.jobFix)); take('X', id); rep(cell(D.Q, d4) === '휴무' && /641D,542C/.test(pmc('X', d4)), '1b 확정되면 휴무 · 받은 기사 줄은 새 번호', cell(D.Q, d4) + ' / ' + pmc('X', d4)); pact(id, 'cancel'); }
// 2 확정된 뒤 이관 → 받은 기사 줄도 새 번호 · 확정 취소하면 깨끗이
mk('S', '551AB'); { const id = post('S', d4), idc = post('S', d5); take('Y', id); mv(C1, '551', '651', d2); rep(pmc('Y', d4) === '군포1 651AB', '2a 확정된 일감: 받은 기사 줄도 새 번호', pmc('Y', d4)); pact(id, 'cancel'); rep(cell(D.S, d4) === '출근' && pmc('Y', d4) === '', '2b 취소하면 둘 다 처음대로', cell(D.S, d4) + ' / ' + pmc('Y', d4)); pact(idc, 'cancel'); rep(/^651AB/.test(jb(idc)), '2c 모집 중 일감도 새 번호', jb(idc)); }
// 3 캠프만 바뀌는 이관 (번호 같음)
mk('U', '561A'); { const id = post('U', d4); mv(C1, '561', '561', d2, C2); rep(/강서1/.test(jb(id)), '3a 캠프도 새 캠프로', jb(id)); take('X', id); rep(cell(D.U, d4) === '휴무', '3b 확정되면 휴무', cell(D.U, d4)); }
// 4 옮긴 뒤 그 번호를 새로 만든 노선: 새로 올린 일감은 그대로
mk('G', '571A'); { mv(C1, '571', '671', d2); mk('H', '571A'); clock('2026-11-20T10:10:00'); const id = post('H', d4); take('Z', id); rep(cell(D.H, d4) === '휴무', '4a 확정되면 휴무', cell(D.H, d4)); call('adm_rcMoveFix', [tok, false]); rep(/^571A/.test(jb(id)), '4b 다시 맞추기를 눌러도 새 571A 는 그대로', jb(id)); }
// 5 이관 예약을 취소하면 일감 · 받은 기사 줄 · 예약 뒤 새로 올린 일감도 옛 번호로
mk('V', '581AB'); { const a = post('V', d5), b = post('V', d6); take('Z', a); const r = mv(C1, '581', '681', d2); clock('2026-11-20T10:20:00'); const c = post('V', d3); const m = [jb(a), pmc('Z', d5), jb(b), jb(c)].join(' · '); const q = cancelMv(r), z = [jb(a), pmc('Z', d5), jb(b)];
  rep(/681AB.*681AB.*681AB.*681AB/.test(m) && z.every((x) => /581AB/.test(x)) && (q.jobLeft || []).length === 1 && /681AB/.test(q.jobLeft[0]), '5a 취소하면 옛 번호 · 예약 뒤 새 번호로 올린 일감은 알려 줌', m + ' → ' + z.join(' · ')); pact(a, 'cancel'); rep(cell(D.V, d5) === '출근' && pmc('Z', d5) === '', '5b 그 뒤 확정 취소도 깨끗이', cell(D.V, d5) + ' / ' + pmc('Z', d5)); }
// 6 번호 둘 중 하나만 다른 캠프로: 못 바꾸는 일감은 안내
mk('I', '591D,592C'); { const id = post('I', d4), p = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '591', toNum: '691', date: d2, toCampId: C2 }, true]); rep(p.ok && p.jobFix.length === 0 && p.warnings.some((x) => /591D,592C.*못 바꿉니다/.test(x)), '6 안내', JSON.stringify(p.warnings)); pact(id, 'cancel'); }
// 7 회전만 맡긴 날: 남은 회전 칸은 업로드에 남고, 같은 회전만 있으면 빠짐
{ const nj = (dt, rt) => { const r = call('adm_pmCreate', [tok, { posterId: D.P, date: dt, kind: '야간', campId: C1, route: rt, price: 1100, time: '20:00', pay: '러너 정산서', useId: '받는 기사 아이디', toId: D.X, mode: 'confirm', okLow: true }, 'confirm']); if (!r.ok) console.log('  등록', r.msg); return r.id; };
  setc('P', d6, '527B'); const id = nj(d6, '527B(D1)'); const j1 = jb(id); if (!/확정/.test(j1)) take('X', id); const c = cell(D.P, d6); rep(/527B ?\(D2/.test(c) && up('P', d6) === c, '7 527B(D1) 만 맡긴 날 남은 회전은 업로드에', j1 + ' ' + c + ' → ' + up('P', d6)); }
// 8 이관 다시 맞추기: 예전(S972 전)에 옛 번호로 남은 일감도 고침
{ const id = post('W', d5), was = jb(id), num = was.match(/^\d+/)[0]; mv(C1, num, '79' + num.slice(-1), d2); ev("(function () { const r = findRow_(SH.PJOB, 'id', '" + id + "'); writeFields_(SH.PJOB, r, { route: '" + was.split('|')[0] + "' }); pmTouch_(); return 1; })()");
  const dry = call('adm_rcMoveFix', [tok, true]), z = jb(id); call('adm_rcMoveFix', [tok, false]); const again = call('adm_rcMoveFix', [tok, true]); rep(dry.cells >= 1 && z === was && /^79/.test(jb(id)) && again.cells === 0, '8 미리보기 → 맞추기 → 남은 것 없음', [z, jb(id), dry.cells, again.cells].join(' ')); }
// 9 나눈 일감(회전별) · 그 일감으로 등록한 이슈도 새 번호 · 회전 늘리기는 겹침 검사
{ const d = DAYS[7] || d3, g = J("(function () { const p = 'JT1', k = 'JT2', now = nowText_(), b = { posterId: '" + D.P + "', poster: '기사P', kind: '야간', date: '" + d + "', campId: '" + C1 + "', camp: '군포1캠프', area: '군포1캠프', price: 1100, createdAt: now, updatedAt: now }; appendObj_(SH.PJOB, Object.assign({}, b, { id: p, status: PST.CLOSED, route: '527AB', split: 'Y' })); appendObj_(SH.PJOB, Object.assign({}, b, { id: k, parentId: p, status: PST.DONE, route: '527AB', rot: '527A,527B(D1,D2)', acceptedId: '" + D.X + "', accepted: '기사X', useId: '주는 기사 아이디' })); stlWriteAll_('stl_pmsplit', [{ date: '" + d + "', cid: 'p', route: '527B', driverId: 'x', name: 'x', qty: '', jobId: 'JT2', memo: '' }]); pmTouch_(); return 1; })()");
  const is = call('adm_schIssueSave', [tok, { id: '', driverId: D.X, date: d, end: d, result: '물량조율', cut: '527B(D1)', kind: '물량조율', reason: 'r', pmJob: 'JT2' }]); if (!is.ok) console.log('  이슈', is.msg);
  mv(C1, '527', '727', d2); const x = J("schIssues_().filter(function (x) { return x.pm && x.pm.j === 'JT2'; }).map(function (x) { return [x.pm.r, x.cut, x.pm.t]; })[0]");
  rep(/^727AB/.test(jb('JT1')) && /^727AB\|727A,727B\(D1,D2\)/.test(jb('JT2')) && JSON.stringify(x) === '["727A,727B(D1,D2)","727B(D1)","군포1 727A,727B(D1,D2)"]' && ev("stlRead_('stl_pmsplit').map(function (r) { return r.route; }).join()") === '727B', '9 나눈 조각 · 이슈도 새 번호', [jb('JT1'), jb('JT2'), JSON.stringify(x)].join(' ')); }
{ const sv = (o) => call('api_pmSave', [T.P, Object.assign({ kind: '야간', date: d3, time: '20:00', area: '군포1캠프', campId: C1, price: 1100, pay: '러너 정산서', okLow: true }, o)]);
  setc('P', d3, '휴무'); const a = sv({ route: '531C(D1)' }), b = sv({ route: '531C(D2)' }), c = sv({ id: a.id, route: '531C(D1,D2)' }), e = sv({ id: a.id, route: '531C(D1)', desc: 'x' });
  rep(a.ok && b.ok && !c.ok && /이미/.test(c.msg) && e.ok, '10 회전 늘려 고치면 이미 맡긴 회전과 겹침 검사', [a.msg, b.msg, c.msg, e.msg].join(' / ')); }
// 11 먼저 만든 이슈를 고쳐 다시 덮은 뒤 나중 것부터 지우기 (P 를 X 가 대신 · X 노쇼 · 첫 이슈 고침)
{ const dt = d6, sv = (o) => call('adm_schIssueSave', [tok, Object.assign({ id: '', date: dt, end: dt, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }, o)]).issue.id, x0 = cell(D.X, dt), w0 = cell(D.W, dt); let q = 0; const tk = () => clock('2026-11-20T13:00:0' + (q++));
  tk(); const a = sv({ driverId: D.W, sub: '업체백업', subWho: D.X }); tk(); const b = sv({ driverId: D.X }); tk(); sv({ id: a, driverId: D.W, reason: 'zz', sub: '업체백업', subWho: D.X }); const m = cell(D.X, dt); call('adm_schIssueDel', [tok, b]); call('adm_schIssueDel', [tok, a]);
  rep(m !== '노쇼' && m !== x0 && cell(D.X, dt) === x0 && cell(D.W, dt) === w0, '11 처음 칸으로', [x0, m, cell(D.X, dt), cell(D.W, dt)].join(' → ')); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
