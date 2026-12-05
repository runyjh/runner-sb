// S562: 기사앱 품앗이 확인 › 받은 일감 — 맡긴 기사가 마감 · 취소한 뒤 같은 노선을 다시 맡긴 묶음은 살아 있는 일감만 카드에
//   예전: 확정된 새 일감(1,600원) 카드에 취소된 옛 일감 단가(1,200원) · 옛 입차시간 · 「다른 기사」 칸 / 마감된 옛 일감이 「지원함」
const F = require('./_fakedom.js');
const dir = process.argv[2];
const X = F.read(dir, 'Index.html');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL ' + t); } };
const mLive = X.match(/\n  const pmTakeLive = [^\n]*\n/);
const mPaint = X.match(/\n  function pmCheckPaint\(\) \{[\s\S]*?\n  \}\n/);
const mCard = X.match(/\n  function pmAppliedCard\(js\) \{[\s\S]*?\n  \}\n/);
ok(!!mPaint && !!mCard, '1 받은 일감 그리기 · 카드 함수 있음');
const el = { innerHTML: '' };
const run = (kind, jobs) => {
  const fn = new Function('PMC', 'pmMineKind', 'pmGroupsOf', 'pmPostedCard', 'pmDay', 'pddTag', 'PM_KIND', 'escH', 'won', 'pmCodeLab', '$',
    (mLive ? mLive[0] : '') + (mCard ? mCard[0] : '') + (mPaint ? mPaint[0] : '') + '; pmCheckPaint();');
  const pmGroupsOf = (list) => { const map = new Map(); list.forEach((j) => { const k = j.grp || j.id; if (!map.has(k)) map.set(k, []); map.get(k).push(j); }); return [...map.values()]; };
  fn({ posted: jobs, applied: jobs }, kind, pmGroupsOf, (js) => '<P ' + js.map((j) => j.id).join('+') + '>', (d) => d, () => '', {}, (v) => String(v == null ? '' : v), (v) => v + '원', (rs) => ({ head: '200', labs: rs }), () => el);
  return el.innerHTML;
};
const J = (id, raw, myApp, o) => Object.assign({ id, rawStatus: raw, status: raw, myApp, route: '200AB', grp: 'g1', date: '2026-12-15', kind: '야간', camp: '군포1캠프', poster: '기사0', price: 1200, time: '20:00' }, o || {});
let h = run('applied', [J('OLD', '취소', '미선정'), J('NEW', '배차 확정', '확정', { accepted: true, price: 1600, time: '23:00' })]);
ok(/1600원/.test(h) && !/1200원/.test(h), '2 취소 뒤 다시 맡겨 확정: 단가는 확정된 일감 것');
ok(/입차 23:00/.test(h) && !/20:00/.test(h), '3 입차시간도 확정된 일감 것');
ok(!/다른 기사/.test(h) && (h.match(/class="cchip /g) || []).length === 1, '4 취소된 옛 일감 칸(「다른 기사」)은 안 보임');
h = run('applied', [J('OLD', '모집 마감', '지원'), J('NEW', '모집 중', '지원', { price: 1500, time: '22:00' })]);
ok(/1500원/.test(h) && !/1200원/.test(h) && /입차 22:00/.test(h), '5 마감 뒤 다시 맡김: 단가 · 입차시간은 새 일감 것');
ok((h.match(/지원함/g) || []).length === 1 && /data-pcx="NEW"/.test(h), '6 「지원함」 칸 하나 · [지원 취소]는 새 일감만');
h = run('applied', [J('A', '모집 마감', '지원')]);
ok(/지원함/.test(h) && /data-pcx="A"/.test(h), '7 마감된 일감 하나뿐이면 예전 그대로');
h = run('applied', [J('A', '취소', '미선정', { route: '201A' }), J('B', '모집 중', '지원', { route: '201B' })]);
ok((h.match(/class="cchip /g) || []).length === 2, '8 노선이 다르면 둘 다 보임');
h = run('posted', [J('OLD', '취소', ''), J('NEW', '모집 중', '')]);
ok(h === '<P OLD+NEW>', '9 맡긴 일감 카드는 그대로 (S556 — 두 칸 다 보임)');
console.log(bad ? 'FAILED ' + bad + '/' + n : 'ok ' + n);
process.exit(bad ? 1 : 0);
