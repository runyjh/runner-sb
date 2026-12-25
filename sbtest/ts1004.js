// (S1004) 나눈 조각을 받은 기사가 일감 상세에서 [확정 취소] → 성공인데 화면이 「일감을 찾을 수 없습니다」로 끝나던 것: 서버가 gone 을 알려 주고 화면은 목록으로 나감
//  사용: node sbtest/ts1004.js <runner-allinone 폴더>
const path = require('path');
const M = require('./_srvmini.js');
const SRCDIR = process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone');
const s = M.start(SRCDIR, '2026-12-01T17:00:00+09:00');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const call = (fn, ...a) => s.J(fn + '(' + a.map((x) => JSON.stringify(x)).join(',') + ')');
const T = JSON.stringify(s.tok);
const tk = {}; ['d1', 'd2', 'd3'].forEach((d) => { tk[d] = s.ev("createSession_('" + d + "', false).token"); });
const end = () => { console.log(fail ? 'FAILED ' + fail : 'OK ' + pass); process.exit(fail ? 1 : 0); };
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프', rot: 'D1,D2' }); return adm_routeAll(" + T + ").camps[0].id; })()");
['200A', '200B', '300A'].forEach((r) => s.J("adm_routeSave(" + T + ", { campId: '" + C1 + "', code: '" + r + "' })"));
s.ev("(function () { ['d1','d2','d3'].forEach(function (id, i) { var o = driverById_(id); writeFields_(SH.DRIVERS, o._row, { schCampId: '" + C1 + "', schCamp: '군포1캠프', baseRoute: i === 0 ? '200AB' : i === 1 ? '300A' : '', qualNo: '123456789' }); forgetDriver_(o); }); return 1; })()");
const rows = s.J("adm_schWeek(" + T + ").drivers.map(function (d) { return { id: d.id, name: d.name }; })");
const row = (n) => rows.find((x) => x.name === '기사' + n).id;
const sch = (list) => call('adm_schSave', s.tok, list.map(([n, date, value]) => ({ row: row(n), date, value, old: '' })));
const jobs = () => s.J("readAll_(SH.PJOB).map(function (j) { return { id: j.id, status: j.status, posterId: j.posterId, acceptedId: j.acceptedId, parentId: j.parentId, date: j.date }; })");
const give = (d, o) => { let r = call('api_pmGive', tk[d], o); for (let i = 0; i < 3 && r && !r.ok && (r.code === 'URG' || r.code === 'LOW'); i++) { o = Object.assign({}, o, r.code === 'URG' ? { okUrg: r.add, okUrgBy: r.by || '' } : { okLow: true }); r = call('api_pmGive', tk[d], o); } return r.ids && r.ids[0]; };
const fs = require('fs');
sch([[0, '2026-12-05', '200AB'], [1, '2026-12-05', '휴무'], [2, '2026-12-05', '휴무'], [0, '2026-12-06', '200AB'], [1, '2026-12-06', '휴무']]);
const p = call('adm_pmCreate', s.tok, { posterId: 'd1', date: '2026-12-05', kind: '야간', campId: C1, route: '200AB', price: 1200, mode: 'open', okLow: true, urg: 0 });
const sg = call('adm_pmSplitGet', s.tok, p.id);
const pl = (a) => a.map(([code, rot, driverId]) => ({ code, rot, driverId, useId: '받는 기사 아이디' }));
call('adm_pmSplitSave', s.tok, p.id, pl([['200A', 'D1', 'd2'], ['200A', 'D2', 'd2'], ['200B', 'D1', 'd3'], ['200B', 'D2', 'd3']]), sg.ver);
const kid = jobs().find((j) => j.parentId === p.id && j.acceptedId === 'd2');
ok(kid && call('api_pmJob', tk.d2, kid.id).ok, '차림: 조각을 받은 기사가 상세를 엶');
const r = call('api_pmCancelApply', tk.d2, kid.id);
ok(r.ok && r.gone === true, '조각 확정 취소 → ok + gone: ' + JSON.stringify(r).slice(0, 80));
ok(!call('api_pmJob', tk.d2, kid.id).ok, '그 조각은 이제 못 엶(예전 그대로)');
// 보통 일감의 지원 취소는 gone 아님 (상세가 그대로 열림)
const J = give('d1', { date: '2026-12-06', codes: [], price: '1200' }); call('api_pmApply', tk.d2, J, '');
const r2 = call('api_pmCancelApply', tk.d2, J);
ok(r2.ok && !r2.gone && call('api_pmJob', tk.d2, J).ok, '보통 일감 지원 취소는 예전 그대로: ' + JSON.stringify(r2).slice(0, 80));
// 화면: 취소 뒤 gone 이면 목록으로
const ix = fs.readFileSync(path.join(SRCDIR, 'src', 'Index.html'), 'utf8');
const ln = ix.split('\n').find((l) => l.indexOf("if (act === 'cancelApply')") >= 0) || '';
ok(/pmRun\('api_pmCancelApply', \[pmCurId\], [^;]*r\.gone \? pmBackFromDetail\(\) : loadPmDetail\(\)/.test(ln), '화면: gone 이면 pmBackFromDetail');
end();
