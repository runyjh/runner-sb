// (S966) 회전을 띄어 적은 여러 노선 「527B (D1),529A (D2),530C」 은 저장할 때 노선에 붙여 적은 모양으로 (괄호 뒤에 노선이 더 있을 때만)
//  사용: node sbtest/ts966.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'ts955.js'), 'utf8'); // 준비(캠프 · 기사 · 도우미)는 ts955 와 같음
eval(src.slice(src.indexOf("const path = "), src.indexOf('// 1 선착순')).replace("const path = require('path');", '').replace(/(^|; )(const|let) /gm, "$1var ").replace(/require\('\.\//g, "require(__dirname + '/"));
const dt = DAYS[2];
const put = (v, d) => call('adm_schSave', [tok, [{ row: D.X, date: d || dt, value: v, old: cell(D.X, d || dt) }]]);
[
  ['527B (D1),529A (D2),530C', '527B(D1),529A(D2),530C'],
  ['527B (D1),529A (D2)', '527B(D1),529A(D2)'],
  ['527B (D1, D2) , 529A', '527B(D1, D2),529A'],
  ['강서1 527b (d1),529A(D2)', '강서1 527b(d1),529A(D2)'],
  ['527B,529A (D1)', '527B,529A (D1)'],
  ['527AB (D1,D2)', '527AB (D1,D2)'],
  ['527B(D1),529A', '527B(D1),529A'],
  ['527B (runner01) 업무등록', '527B (runner01) 업무등록'],
  ['휴무', '휴무'],
].forEach(([v, w], i) => {
  const r = put(v), got = cell(D.X, dt), rp = (r.replaced || [])[0];
  rep(r.ok && got === w && (v === w ? !rp : !!rp && rp.value === w), (i + 1) + ' 「' + v + '」', got + ' ' + JSON.stringify(r.replaced));
});
{ put('527B (D1),529A (D2),530C'); const u = J("issUnits_(" + JSON.stringify(cell(D.X, dt)) + ", ['D1','D2','F3'])"); rep(JSON.stringify(u.units) === '{"527B":["D1"],"529A":["D2"],"530C":["D1","D2","F3"]}', '10 노선마다 제 회전으로 읽힘', JSON.stringify(u)); }
rep(J("normBaseRoute_('527b (d1),529a')") === '527B(D1),529A' && J("normBaseRoute_('530ab  (f3)')") === '530AB (F3)', '11 담당 노선 칸도 같음', J("normBaseRoute_('527b (d1),529a')"));
{ const r = call('adm_schSave', [tok, [{ row: D.X, date: dt, value: '527B (D1),529A', old: '엉뚱한 옛 값' }]]); rep(r.conflicts.length === 1 && !(r.replaced || []).length, '12 충돌로 저장 안 된 칸은 바꿨다고 하지 않음', JSON.stringify(r).slice(0, 200)); }
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 / ' + R.length); process.exit(bad ? 1 : 0);
