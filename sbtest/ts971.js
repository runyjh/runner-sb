// (S971) 이관 예약 전에 옛 번호로 올린 품앗이: 일부 번호만 이관 · 캠프까지 이관 · 같은 날 이어받은 번호 · 그 뒤 노선 변경 · 겹침 검사 · 마감보고 캠프 · 세 이슈가 겹친 칸
//  사용: node sbtest/ts971.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const setc = (k, d, v) => call('adm_schSave', [tok, [{ row: D[k], date: d, value: v, old: cell(D[k], d) }]]);
const quick = (k, d) => (((call('api_pmQuick', [T[k]]).days || []).filter((x) => x.date === d)[0] || {}).codes || []).map((x) => x.code + (x.given ? '*' : '')).join();
const mv = (c, n, to, d, c2) => { const r = call('adm_rcMove', [tok, { fromCampId: c, fromNum: n, toNum: to, date: d, toCampId: c2 || c }, false]); if (!r.ok) console.log('  이관', r.msg); return r; };
const post = (k, d) => { const g = call('api_pmGive', [T[k], { date: d, codes: [], price: 1100, pick: '선착순' }]); if (!g.ok) console.log('  맡기기', k, d, g.msg); return (g.ids || [])[0]; };
const take = (k, id) => { const a = call('api_pmApply', [T[k], id, '']); if (!a.confirmed) console.log('  확정', k, a.msg); return a.confirmed; };
call('adm_campSave', [tok, { name: '강서1캠프', rot: 'D1,D2,F3' }]); const C2 = call('adm_routeAll', [tok]).camps.find((x) => /강서/.test(x.name)).id;
const mk = (k, route, camp) => { route.split(',').forEach((c) => { const m = c.match(/^(\d+)([A-Z]+)/); m[2].split('').forEach((l) => call('adm_routeSave', [tok, { campId: camp || C1, code: m[1] + l }])); });
  call('adm_createDriver', [tok, { name: '기사' + k, loginId: k.toLowerCase() + 'drv0101', driverType: '고정', phone: '010-4100-' + (3000 + k.charCodeAt(0)), schCampId: camp || C1, baseRoute: route }]);
  D[k] = call('adm_listDrivers', [tok]).rows.filter((d) => d.name === '기사' + k)[0].id; T[k] = ev("createSession_('" + D[k] + "', true).token"); DAYS.forEach((d) => setc(k, d, '출근')); };
const d2 = DAYS[2], d3 = DAYS[3], d4 = DAYS[4], d5 = DAYS[5];
// 1 두 번호 중 하나만 이관 (541D,542C → 641D,542C)
mk('Q', '541D,542C'); { const id = post('Q', d4), id2 = post('Q', d5); mv(C1, '541', '641', d2);
  rep(quick('Q', d4) === '542C*,641D*', '1a 한 번호만 이관해도 이미 맡긴 날로', quick('Q', d4));
  take('X', id); rep(cell(D.Q, d4) === '휴무', '1b 확정되면 휴무 (새 번호 노선이 안 남음)', cell(D.Q, d4));
  call('adm_pmAction', [tok, id, 'cancel', '']); rep(cell(D.Q, d4) === '출근', '1c 취소하면 처음 칸', cell(D.Q, d4)); }
// 2 캠프까지 이관 (군포1 551AB → 강서1 651AB)
mk('S', '551AB'); { const id = post('S', d4); mv(C1, '551', '651', d2, C2); take('Y', id);
  rep(cell(D.S, d4) === '휴무', '2a 캠프가 바뀌는 이관도 확정되면 휴무', cell(D.S, d4));
  const w = J("eodRoster_('" + d3 + "', '" + C2 + "').map(function (x) { return x.name + x.codes.join(); })"), w1 = J("eodRoster_('" + d3 + "', '" + C1 + "').map(function (x) { return x.name; })");
  rep(w.indexOf('기사S651A,651B') >= 0 && w1.indexOf('기사S') < 0, '2b 마감보고 협업 명단: 이관일부터 새 캠프', JSON.stringify([w, w1])); }
// 3 같은 날 이어받은 번호 (561→562 · 562→563)
mk('U', '561A'); mk('V', '562A'); { const u = post('U', d4), v = post('V', d4); clock('2026-11-20T10:01:00'); mv(C1, '562', '563', d2); mv(C1, '561', '562', d2);
  rep(quick('U', d4) === '562A*' && quick('V', d4) === '563A*', '3a 한 번씩만 바뀜', quick('U', d4) + ' ' + quick('V', d4));
  take('X', u); take('Z', v); rep(cell(D.U, d4) === '휴무' && cell(D.V, d4) === '휴무', '3b 둘 다 확정되면 휴무', cell(D.U, d4) + ' ' + cell(D.V, d4)); }
// 4 이관 뒤 다른 노선으로 바뀐 기사: 옛 일감이 확정돼도 지금 노선은 그대로
mk('G', '571A'); call('adm_routeSave', [tok, { campId: C1, code: '730C' }]); { const id = post('G', d5); mv(C1, '571', '671', d2); call('adm_rcSave', [tok, { driverId: D.G, date: d3, toCampId: C1, toRoute: '730C' }]); const c0 = cell(D.G, d5); take('X', id);
  rep(cell(D.G, d5) === c0 && c0 !== '휴무', '4 다른 노선(730C)으로 바뀐 날은 안 비움', c0 + ' → ' + cell(D.G, d5)); }
// 5 겹침 검사: 수정 · 사무실 대행 등록 · 칸 저장
mk('H', '581AB'); { const id = post('H', d4), id6 = post('H', DAYS[6]); mv(C1, '581', '681', d2);
  clock('2026-11-20T10:05:00'); const nj = call('adm_pmCreate', [tok, { posterId: D.H, date: d4, kind: '야간', campId: C1, route: '681AB', price: 1100, time: '20:00', pay: '러너 정산서', useId: '받는 기사 아이디' }]);
  rep(!nj.ok && /이미/.test(nj.msg || ''), '5a 사무실이 새 번호로 또 등록하면 막음', nj.msg);
  const d6 = DAYS[6]; setc('H', d6, '530A'); take('Y', id6); const c1 = cell(D.H, d6), r = setc('H', d6, '출근'); rep(c1 === '530A' && cell(D.H, d6) === '530A' && (r.pmLocked || []).length === 1, '5b 맡긴 노선을 도로 적으면 막음', c1 + ' → ' + cell(D.H, d6)); }
// 6 한 기사를 네 이슈가 차례로 (첫째 → 셋째가 같은 노선) : 가운데를 지워도 남은 이슈의 값이 살아 있음
mk('I', '527A'); { const dt = d3, s = (k, sub) => call('adm_schIssueSave', [tok, { id: '', driverId: D[k], date: dt, end: dt, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '업체백업', subWho: D[sub], force: true }]).issue.id, del = (id) => call('adm_schIssueDel', [tok, id]);
  setc('P', dt, '527A'); setc('I', dt, '527A'); const x0 = cell(D.X, dt); let t = 0; const tick = () => clock('2026-11-20T11:00:0' + (t++));
  tick(); const a = s('P', 'X'); tick(); const b = s('W', 'X'); tick(); const c = s('I', 'X'); tick(); const e = s('U', 'X'); del(a); del(e);
  const m = cell(D.X, dt); del(c); const m2 = cell(D.X, dt); del(b); rep(m === '527A' && m2 === '530A' && cell(D.X, dt) === x0, '6 지울 때마다 바로 앞 값으로', [m, m2, cell(D.X, dt), x0].join(' → ')); }
// 7 다른 이슈가 덮은 이슈를 고쳐 대신 뛸 몫이 없어진 뒤 지우기
{ const dt = d5, sv = (o) => call('adm_schIssueSave', [tok, Object.assign({ id: '', date: dt, end: dt, result: '노쇼', cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }, o)]).issue.id, x0 = cell(D.X, dt), p0 = cell(D.P, dt);
  const a = sv({ driverId: D.P, sub: '업체백업', subWho: D.X }), b = sv({ driverId: D.X }); sv({ id: a, driverId: D.P, result: '물량조율', cut: '527B', sub: '업체백업', subWho: D.X });
  const m0 = cell(D.X, dt); call('adm_schIssueDel', [tok, a]); call('adm_schIssueDel', [tok, b]); const m = cell(D.X, dt); rep(m === x0 && cell(D.P, dt) === p0, '7 고친 뒤 지워도 처음 칸', m0 + ' → ' + m + ' ' + cell(D.P, dt)); }
// 8 숫자만 있는 노선 옆 회전
rep(ev("schRotTidy_('527B (D1),530')") === '527B(D1),530', '8 숫자만 있는 노선도 붙여 적음', ev("schRotTidy_('527B (D1),530')"));
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
