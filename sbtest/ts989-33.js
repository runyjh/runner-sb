// (S989-33) 은행 엑셀 「적요」 말고 이름 칸 · 같은 근무자 연결 때 「출근 (D1)」 의 회전이 남음
//  사용: node sbtest/ts989-33.js [원본 폴더]
const path = require('path'), { execFileSync } = require('child_process'), SRC = process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone');
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const o = execFileSync(process.execPath, [path.join(__dirname, 'sim-xls.js'), SRC, '11', '1500'], { encoding: 'utf8' }); ok('은행 엑셀 무작위 1,500개', / bad 0 /.test(o), o.slice(-200));
const s = require('./_srvmini.js').start(SRC, '2026-12-07T10:00:00+09:00'), T = JSON.stringify(s.tok);
s.ev("(function () { ['d1', 'd2'].forEach(function (id, i) { var o = driverById_(id); writeFields_(SH.DRIVERS, o._row, { baseRoute: '30' + (i + 1) + 'AB', loginId: 'login' + id }); forgetDriver_(o); }); })(); 1");
const D = [['d1', 'logind1'], ['d2', 'logind2']];
if (D.length < 2) ok('기사 자료', false, D); else {
  const [a, b] = D, day = '2026-12-10';
  const set = (id, v) => s.J("(function () { const old = schCellsOf_('" + id + "', ['" + day + "'])['" + day + "'] || ''; return old === '" + v + "' ? { ok: true } : adm_schSave(" + T + ", [{ row: '" + id + "', date: '" + day + "', value: '" + v + "', old: old }]); })()");
  const r1 = set(a[0], '출근 (D1)'), r2 = set(b[0], '휴무'), r = s.J('adm_schWorkerLink(' + T + ", '" + a[0] + "', '" + b[0] + "', false)"), m = (r.moves || []).find((x) => x.date === day);
  ok('「출근 (D1)」 을 옮겨도 (D1) 이 남음', m && /\(D1\) \(/.test(m.to) && m.to.indexOf(a[1]) > 0, [r1, r2, m, r.conflicts, D]);
}
console.log(bad ? 'FAIL ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
