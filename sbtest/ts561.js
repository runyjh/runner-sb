// S561: 기사앱 일감 받기 — 마감한 뒤 같은 날 같은 노선을 다시 맡긴 묶음은 살아 있는 일감만 카드에
const F = require('./_fakedom.js');
const dir = process.argv[2];
const X = F.read(dir, 'Index.html');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
const mLive = X.match(/\n  const pmTakeLive = [^\n]*\n/);
const mPaint = X.match(/\n  function pmTakePaint\(\) \{[\s\S]*?\n  \}\n/);
ok(!!mPaint, '1 일감 받기 그리기 함수 있음');
const cards = [];
const el = { textContent: '', innerHTML: '' };
const run = (jobs) => {
  cards.length = 0;
  const fn = new Function('PMT', 'pmDateSel', 'pmGroupsOf', 'pmGrpState', 'pmTakeCard', 'pmDay', '$', (mLive ? mLive[0] : '') + (mPaint ? mPaint[0] : '') + '; pmTakePaint();');
  const pmGroupsOf = (list) => { const map = new Map(); list.forEach((j) => { const k = j.grp || j.id; if (!map.has(k)) map.set(k, []); map.get(k).push(j); }); return [...map.values()]; };
  fn({ jobs }, '', pmGroupsOf, (g) => (g.some((j) => j.status === '모집 중') ? '' : 'closed'), (js) => { cards.push(js.map((j) => j.id)); return 'c'; }, (d) => d, () => el);
  return cards.map((c) => c.join('+')).join(' / ');
};
const J = (id, status, route, grp) => ({ id, status, route, grp, date: '2026-12-10' });
ok(run([J('new', '모집 중', '200AB', 'g1'), J('old', '모집 마감', '200AB', 'g1')]) === 'new', '2 마감 뒤 다시 맡김: 새 일감만 (' + run([J('new', '모집 중', '200AB', 'g1'), J('old', '모집 마감', '200AB', 'g1')]) + ')');
ok(run([J('old', '모집 마감', '200AB', 'g1'), J('new', '모집 중', '200AB', 'g1')]) === 'new', '3 순서가 바뀌어도 새 일감만');
ok(run([J('a', '모집 마감', '200AB', 'g1')]) === 'a', '4 마감뿐인 묶음은 그대로 (모집 마감 카드)');
ok(run([J('a', '모집 마감', '201A', 'g1'), J('b', '모집 중', '201B', 'g1')]) === 'a+b', '5 노선이 다른 마감 코드는 그대로 보임');
ok(run([J('a', '모집 마감', '200AB', 'g1'), J('b', '배차 확정', '200AB', 'g1')]) === 'b', '6 마감 뒤 다시 맡겨 확정된 것: 확정된 일감만');
ok(run([J('a', '모집 마감', '200AB', 'g1'), J('c', '모집 마감', '200AB', 'g1')]) === 'a+c', '7 둘 다 마감이면 그대로');
ok(run([J('a', '모집 중', '200AB', 'g1'), J('b', '모집 마감', '200AB', 'g2')]) === 'a / b', '8 다른 묶음은 건드리지 않음');
console.log(bad ? 'FAILED ' + bad + '/' + n : 'ok ' + n);
process.exit(bad ? 1 : 0);
