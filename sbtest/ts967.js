// (S967) 노선 이관이 예약됐거나 지난 뒤의 「출근」 칸은 그날의 담당 노선으로: 품앗이 맡기기 · 두 번 맡기기 막기 · 확정 뒤 휴무 · 마감보고
//  사용: node sbtest/ts967.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const setc = (k, d, v) => call('adm_schSave', [tok, [{ row: D[k], date: d, value: v, old: cell(D[k], d) }]]);
const quick = (k, d) => (((call('api_pmQuick', [T[k]]).days || []).filter((x) => x.date === d)[0] || {}).codes || []).map((x) => x.code + (x.given ? '*' : '')).join();
const d2 = DAYS[2], d4 = DAYS[4], d5 = DAYS[5] || DAYS[4];
setc('P', d2, '출근'); setc('P', d4, '출근');
// 이관 예약 전에 이관 뒤 날(d4) 일감을 옛 번호로 올려 둠
const g0 = call('api_pmGive', [T.P, { date: d4, codes: ['527A', '527B'], price: 1100, pick: '선착순' }]);
const mv = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '527', toNum: '627', date: d2, toCampId: C1 }, false]);
rep(g0.ok && mv.ok !== false, '1 준비: 옛 번호로 올린 뒤 이관 예약', JSON.stringify([g0.msg, mv.msg]));
rep(quick('P', d2) === '627A,627B', '2 이관 예약 뒤: 이관일부터는 새 번호로 맡김', quick('P', d2));
rep(quick('P', d4) === '627A*,627B*', '3 옛 번호로 올린 날은 이미 맡긴 날로', quick('P', d4));
{ const r = call('api_pmGive', [T.P, { date: d4, codes: [], price: 1100, pick: '선착순' }]); rep(!r.ok && /이미 맡겼/.test(r.msg || ''), '4 같은 날을 새 번호로 또 맡기지 못함', r.msg); }
{ const ap = call('api_pmApply', [T.X, (g0.ids || [])[0], '']); rep(ap.confirmed === true && cell(D.P, d4) === '휴무', '5 옛 번호 일감이 이관 적용 전에 확정돼도 맡긴 기사는 휴무', JSON.stringify([ap.msg, cell(D.P, d4)])); }
{ const g = call('api_pmGive', [T.P, { date: d2, codes: ['627A', '627B'], price: 1100, pick: '선착순' }]), ap = call('api_pmApply', [T.Y, (g.ids || [])[0], '']); rep(ap.confirmed === true && cell(D.P, d2) === '휴무', '6 새 번호 일감도 적용 전에 확정되면 휴무', JSON.stringify([g.msg, ap.msg, cell(D.P, d2)]));
  const c = call('api_pmCancel', [T.P, (g.ids || [])[0], '사정', '사정']); console.log('  (취소)', c.ok, c.msg || '', cell(D.P, d2)); }
// 노선 번호가 둘인 기사(541D,542C → 641D · 642C): 예약 뒤 옛 번호로 올라간 일감
{ ['541D', '542C'].forEach((c) => call('adm_routeSave', [tok, { campId: C1, code: c }]));
  call('adm_createDriver', [tok, { name: '기사Q', loginId: 'qdrv01', driverType: '고정', phone: '010-4000-3099', schCampId: C1, baseRoute: '541D,542C' }]);
  D.Q = call('adm_listDrivers', [tok]).rows.filter((d) => d.name === '기사Q')[0].id; T.Q = ev("createSession_('" + D.Q + "', true).token"); setc('Q', d4, '출근'); setc('Q', d2, '541D,542C');
  const g = call('api_pmGive', [T.Q, { date: d4, codes: [], price: 1100, pick: '선착순' }]);
  const a1 = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '541', toNum: '641', date: d2, toCampId: C1 }, false]), a2 = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '542', toNum: '642', date: d2, toCampId: C1 }, false]);
  rep(quick('Q', d4) === '641D*,642C*', '10 번호가 둘인 일감도 이미 맡긴 날로', quick('Q', d4) + ' ' + JSON.stringify([g.msg, a1.msg, a2.msg]));
  const ap = call('api_pmApply', [T.Z, (g.ids || [])[0], '']); rep(ap.confirmed === true && cell(D.Q, d4) === '휴무', '11 확정되면 휴무 (한 노선만 빠지지 않음)', JSON.stringify([ap.msg, cell(D.Q, d4)])); }
// 마감보고: 이관일 표는 새 번호 · 이관 전날 표는 이관 뒤에 봐도 옛 번호
const dE = J("eodWorkOf_(driverById_('" + D.P + "'), '" + DAYS[1] + "')"), wOf = (d) => { setc('W', d, '출근'); return J("(function () { var o = driverById_('" + D.P + "'); return [rcHome_(o, '" + d + "').baseRoute]; })()")[0]; };
setc('P', DAYS[1], '출근');
const ew = (d) => J("(eodWorkOf_(driverById_('" + D.P + "'), '" + d + "') || {}).codes || []").join();
rep(ew(DAYS[1]) === '527A,527B', '7 이관 전날 근무는 옛 번호', ew(DAYS[1]));
clock(d2 + 'T08:00:00'); ev('rcApplyDue_(); 1');
rep(ew(DAYS[1]) === '527A,527B', '8 이관이 적용된 뒤에 봐도 전날은 옛 번호', ew(DAYS[1]));
{ const r = J("(function () { var x = eodDays_(['" + DAYS[1] + "'])[0].rows.filter(function (r) { return r.driverId === '" + D.P + "'; })[0]; return x ? x.routes : ''; })()"); rep(r === '527AB', '9 관리자 마감보고 표도 같음', r); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
