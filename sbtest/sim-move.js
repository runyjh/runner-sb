// 노선 이관 → (다시 맞추기) → 이관 취소 무작위 시험: 일감 · 칸 · 받은 기사 줄 · 이슈 원래 칸 · 맡긴 기록이 모두 처음대로인지
//  사용: node sbtest/sim-move.js <runner-allinone 폴더> <씨앗> <초>
const fs = require('fs'), path = require('path');
const base71 = fs.readFileSync(path.join(__dirname, 'ts971.js'), 'utf8');
eval(base71.slice(base71.indexOf("const src = "), base71.indexOf('// 1 두 번호')).replace(/(^|; )(const|let) /gm, "$1var "));
let sd = +process.argv[3] || 1; const R0 = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648, pk = (a) => a[Math.floor(R0() * a.length)];
mk('Q', '541D,542C'); mk('S', '551AB'); mk('U', '561A'); mk('V', '562A'); mk('H', '562B', C2);
const KS = ['P', 'W', 'X', 'Y', 'Z', 'Q', 'S', 'U', 'V', 'H'].filter((k) => D[k]), FD = DAYS.slice(1, 7), ids = [], iss = [], log = [];
const snap = () => J("(function () { const h = schHeader_(), v = schSheet_().getDataRange().getValues().slice(1), c = {}; v.forEach(function (r) { Object.keys(h.dates).forEach(function (d) { const x = String(r[h.dates[d]] || ''); if (x) c[r[h.fixed['행ID']] + '|' + d] = x; }); }); const g = pmGiveLoad_(), gg = {}; Object.keys(g).sort().forEach(function (k) { gg[k] = JSON.stringify(g[k]); }); const j = {}; readAll_(SH.PJOB).forEach(function (x) { j[x.id] = [x.route, x.rot, x.campId, x.camp, x.area, x.status].join('|'); }); const i = {}; schIssues_().filter(function (x) { return x.kind !== ISS.UNSET; }).forEach(function (x) { const s = (x.orig || {})['@sub']; if (s) ['cells', 'put'].forEach(function (f) { Object.keys(s[f] || {}).forEach(function (d) { if (d < x.date || d > (x.end || x.date)) delete s[f][d]; }); }); /* 기간을 줄인 이슈에 남은 지난 기억은 안 씀 */ const k = [x.driverId, x.date, x.end, x.result, x.cut, JSON.stringify([x.orig, x.pm])].join('|'); i[k] = (i[k] || 0) + 1; }); return { c: c, g: gg, j: j, i: i, d: readAll_(SH.DRIVERS).map(function (o) { return o.id + o.schCampId + o.baseRoute; }), r: rcRows_(true).reduce(function (q, c) { if (c.kind === RCK.DRV && c.status === RCS.WAIT) q[c.id] = [c.date, c.toCampId, c.toRoute, c.memo || ''].join('|'); return q; }, {}) }; })()");
const diff = (a, b) => { const o = []; ['c', 'g', 'j', 'i', 'd', 'r'].forEach((k) => new Set(Object.keys(a[k]).concat(Object.keys(b[k]))).forEach((x) => { if (a[k][x] !== b[k][x]) o.push(k + ' ' + x + ': ' + a[k][x] + ' → ' + b[k][x]); })); return o; };
const t0 = Date.now(), lim = (+process.argv[4] || 40) * 1000; let n = 0, bad = 0, mvN = 0, t = Date.parse('2026-11-20T09:00:00Z');
const NUM = [[C1, '541'], [C1, '542'], [C1, '551'], [C1, '561'], [C1, '562'], [C2, '562'], [C1, '527'], [C1, '530']];
while (Date.now() - t0 < lim && bad < 4) {
  t += 60000; clock(new Date(t % 86400000 + Date.parse('2026-11-20T00:00:00Z')).toISOString().slice(0, 19).replace(/T.*/, (z) => 'T' + ('0' + (10 + Math.floor(n / 600))).slice(-2) + ':' + ('0' + Math.floor(n / 10) % 60).slice(-2) + ':' + ('0' + (n % 10) * 5).slice(-2)));
  n++; const k = pk(KS), d = pk(FD), x = R0(); let m = '';
  if (x < .3) { const g = call('api_pmGive', [T[k], { date: d, codes: [], price: 1100, pick: '선착순' }]); if (g.ok) ids.push(g.ids[0]); m = '맡김 ' + k + d + (g.ok ? '' : ' ✗'); }
  else if (x < .5 && ids.length) { const id = pk(ids), r = call('api_pmApply', [T[k], id, '']); m = '받음 ' + k + id + (r.confirmed ? '' : ' ✗'); }
  else if (x < .6 && ids.length) { const id = pk(ids), r = call('adm_pmAction', [tok, id, pk(['cancel', 'reopen']), '']); m = '취소/열기 ' + id + (r.ok ? '' : ' ✗'); }
  else if (x < .72) { const s = pk(KS), r = call('adm_schIssueSave', [tok, Object.assign({ id: '', driverId: D[k], date: d, end: pk([d, FD[5]]) , cut: '', kind: '차량고장', reason: 'r', sub: '', subWho: '', force: true }, pk([{ result: '노쇼' }, { result: '병가' }, { result: '물량조율', cut: 'D1' }]), s !== k && R0() < .6 ? { sub: '업체백업', subWho: D[s] } : {})]); if (r.ok && r.issue) iss.push(r.issue.id); m = '이슈 ' + k + d + (r.ok ? '' : ' ✗'); }
  else if (x < .77 && iss.length) { const i = pk(iss); call('adm_schIssueDel', [tok, i]); m = '이슈 지움'; }
  else if (x < .8) { const r = call('adm_rcSave', [tok, { driverId: D[k], date: d, toCampId: pk([C1, C1, C2]), toRoute: pk(['541D', '541D,542C', '561A', '562B', '551A']), force: true }]); m = '노선예약 ' + k + d + (r.ok ? r.change.toRoute : ' ✗'); }
  else if (x < .84) { setc(k, d, pk(['출근', '휴무', '527B(D2)', '541D,542C', '561A', '551A', '강서1 562B'])); m = '칸 ' + k + d; }
  else { const a = snap(), hop = 1 + Math.floor(R0() * 2), L = []; const w = [];
    for (let i = 0; i < hop; i++) { const q = pk(NUM), to = R0() < .15 ? q[1] : String(600 + Math.floor(R0() * 300)), c2 = to === q[1] || R0() < .3 ? (q[0] === C1 ? C2 : C1) : q[0], r = call('adm_rcMove', [tok, { fromCampId: q[0], fromNum: q[1], toNum: to, date: pk(FD), toCampId: c2 }, false]); if (r.ok) { L.push(r.moveId); w.push(q[1] + '→' + to + (c2 !== q[0] ? '캠프' : '') + r.date); } }
    if (R0() < .5) { call('adm_rcMoveFix', [tok, false]); w.push('맞추기'); }
    mvN += L.length; let Q = process.env.ORD && R0() < .5 ? L.slice() : L.slice().reverse(); for (let g = 0; g < 4 && Q.length; g++) Q = Q.filter((i) => !call('adm_rcCancel', [tok, i]).ok); if (Q.length) w.push('취소 안 됨'); /* ORD=1 이면 등록 순서로도 취소 */ const o = diff(a, snap()); m = '이관·취소 ' + w.join(' ');
    if (o.length) { bad++; console.log('■ ' + m + '\n   ' + o.slice(0, 6).join('\n   ') + '\n  앞: ' + log.slice(-6).join(' / ')); } }
  log.push(m);
}
console.log('n ' + n + ' 이관 ' + mvN + ' bad ' + bad + ' 실패 ' + log.filter((x) => /✗/.test(x)).length); process.exit(bad ? 1 : 0);
