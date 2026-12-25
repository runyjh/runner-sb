// (S1003) 취소한 뒤 같은 날 같은 노선을 다시 맡긴 일감: 예전 번호(예전 알림 · 받은 일감 카드)로 열어도 살아 있는 새 일감이 열림
//  사용: node sbtest/ts1003.js <runner-allinone 폴더>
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
const D = ['2026-12-05', '2026-12-06', '2026-12-07'];
sch([].concat(...D.map((d) => [[0, d, '200AB'], [1, d, '휴무'], [2, d, '휴무']])));
// 1) 취소 → 같은 날 같은 노선 다시 맡김
const J1 = give('d1', { date: D[0], codes: [], price: '1200' }); call('api_pmApply', tk.d2, J1, '');
call('api_pmClose', tk.d1, J1, 'cancel'); const J2 = give('d1', { date: D[0], codes: [], price: '1200' });
ok(J1 && J2 && J1 !== J2, '차림: 새 일감이 새 번호로 생김');
const a = call('api_pmJob', tk.d2, J1); ok(a.ok && a.job && a.job.id === J2, '지원했던 기사가 예전 번호로 → 새 일감이 열림: ' + JSON.stringify(a).slice(0, 90));
const b = call('api_pmJob', tk.d3, J1); ok(b.ok && b.job && b.job.id === J2, '알림만 받은 기사가 예전 번호로 → 새 일감');
const c = call('api_pmJob', tk.d1, J1); ok(c.ok && c.job && c.job.id === J1, '맡긴 기사는 예전 그대로 취소된 내 일감을 봄');
const d = call('api_pmJob', tk.d2, J2); ok(d.ok && d.job.id === J2, '새 번호는 그대로');
// 2) 취소만 하고 다시 안 맡김 → 예전 그대로 안내
const J3 = give('d1', { date: D[1], codes: [], price: '1200' }); call('api_pmApply', tk.d2, J3, ''); call('api_pmClose', tk.d1, J3, 'cancel');
const e = call('api_pmJob', tk.d2, J3); ok(!e.ok && /찾을 수 없습니다/.test(e.msg || ''), '다시 맡긴 것이 없으면 예전 안내 그대로');
// 3) 다른 날에 살아 있는 일감은 잇지 않음
const J4 = give('d1', { date: D[2], codes: [], price: '1200' });
const f = call('api_pmJob', tk.d2, J3); ok(J4 && !f.ok, '다른 날 일감으로는 잇지 않음');
// 4) 다시 맡긴 것도 취소됐으면 안내
call('api_pmClose', tk.d1, J2, 'cancel');
const g = call('api_pmJob', tk.d2, J1); ok(!g.ok, '새 일감도 취소면 안내');
// 5) 화면: 서버가 이어 준 일감 번호로 이 화면의 번호도 바꿈 (그 뒤 지원 · 취소가 살아 있는 일감에 들어감)
const ix = require('fs').readFileSync(path.join(SRCDIR, 'src', 'Index.html'), 'utf8');
ok(/if \(r\.job && r\.job\.id && r\.job\.id !== pmCurId\) pmCurId = r\.job\.id;[^\n]*\n\s*pmExt = r\.ext === true; pmModeSync\(\); renderPmDetail\(r\.job\);/.test(ix), '화면: 이어 준 일감 번호로 pmCurId 를 바꿈');
const J5 = give('d1', { date: D[0], codes: [], price: '1200' }); const h = call('api_pmJob', tk.d3, J1);
ok(h.ok && h.job.id === J5 && call('api_pmApply', tk.d3, h.job.id, '').ok, '이어 준 번호로 지원하면 됨');
end();
