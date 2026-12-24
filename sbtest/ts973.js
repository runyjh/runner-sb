// (S973) 번호를 차례로 미는 이관(562→563 · 561→562) · 다시 맞추기 · 순서 안내 — 아래는 ts972 준비
// 이관하면 이미 올라온 품앗이 일감의 번호도 새 번호로 (받은 기사 품앗이 줄 · 이슈까지) · 취소하면 되돌림 · 회전만 맡긴 날의 업로드 · 회전 늘리기 겹침
//  사용: node sbtest/ts973.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8'); // 준비는 ts971 과 같음
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
const jb = (id) => J("(function () { const j = pmData_().jobs.filter(function (x) { return x.id === '" + id + "'; })[0]; return [j.route, j.rot || '', j.camp, j.status].join('|'); })()");
const pmc = (k, d) => J("(function () { const h = schHeader_(), sh = schSheet_(), v = sh.getDataRange().getValues(); const r = v.filter(function (x) { return String(x[0]) === SCH_PM_PREFIX + '" + D[k] + "'; })[0]; return r ? String(r[h.dates['" + d + "']] || '') : ''; })()");
const up = (k, d) => J("(function () { const o = driverById_('" + D[k] + "'), c = {}; c['" + d + "'] = schCellsOf_(o.id, ['" + d + "'])['" + d + "'] || ''; return pmGaveCells_({ id: o.id, campId: o.schCampId, camp: o.schCamp, baseRoute: o.baseRoute }, c)['" + d + "']; })()");
const pact = (id, a) => call('adm_pmAction', [tok, id, a, '']);
const cancelMv = (r) => call('adm_rcCancel', [tok, r.moveId]);
const d6 = DAYS[6];

// 1 562→563 뒤 561→562: 다시 맞추기를 눌러도 561→562 기사는 그대로
mk('U', '561A'); mk('V', '562A'); setc('U', d5, '561A'); setc('V', d5, '562A'); const w = call('adm_rcMove', [tok, { fromCampId: C1, fromNum: '561', toNum: '562', date: d2, toCampId: C1 }, true]).warnings;
rep(w.some((x) => /기사V.*562 이관을 먼저/.test(x)), '1a 순서를 바꿔 등록하려 하면 안내', JSON.stringify(w));
clock('2026-11-20T10:01:00'); mv(C1, '562', '563', d2); clock('2026-11-20T10:02:00'); { const r = mv(C1, '561', '562', d2); rep(!r.warnings.length, '1b 순서대로면 안내 없음', JSON.stringify(r.warnings)); }
{ const r = call('adm_rcMoveFix', [tok, false]); rep(r.drivers === 0 && r.cells === 0 && cell(D.U, d5) === '562A' && cell(D.V, d5) === '563A', '1c 다시 맞추기 뒤에도 그대로', [r.drivers, r.cells, cell(D.U, d5), cell(D.V, d5)].join(' ')); }
// 2 안 이어받은 번호는 예전처럼 맞춤
mk('S', '551AB'); mv(C1, '551', '651', d2); setc('S', d5, '551AB'); { const r = call('adm_rcMoveFix', [tok, false]); rep(r.cells === 1 && cell(D.S, d5) === '651AB', '2 남은 옛 번호는 새 번호로', cell(D.S, d5)); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
