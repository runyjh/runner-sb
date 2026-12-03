// S524: 올인원 노선관리 › 구분별 단가 — [단가 저장]을 누르고 답을 기다리는 사이 다른 칸을 고치면 ① 단추가 다시 켜져 두 번 보낼 수 있었고 ② 답이 오면 그 사이 고친 칸이 「단가를 저장했습니다」와 함께 말없이 사라지던 것 → 저장 중에는 단추가 잠겨 있고, 보낸 그대로인 줄만 비움.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf("\n  const PKEYS = ['p1', 'p2', 'p3', 'p4', 'p5'];"), z = ad.indexOf('\n  /** 노선 수정 창: 이 노선에 걸린 구분2~5 단가 (보기 전용) */');
ok(a > 0 && z > a, '구분별 단가 코드 조각');
const frag = ad.slice(a, z);
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], curCamp: 'C1', calls: [], toasts: [], confirm: () => true, esc: (x) => String(x), normCode: (x) => String(x || ''), koSort: (p, q) => String(p).localeCompare(String(q)),
    RT: { prices: [{ campId: 'C1', num: '200', level: 2, value: 'A', p1: '800', p2: '', p3: '', p4: '', p5: '', fee: '', updatedAt: 't1' }] },
    routesOf: () => [{ g1: '200', g2: 'A', g3: 'B' }, { g1: '201', g2: 'A', g3: 'B' }], feeP2: () => null, xpFee: () => '', toast: (t) => B.toasts.push(t) };
  B.api = (fn, camp, rows) => { B.calls.push({ fn, camp, rows: JSON.parse(JSON.stringify(rows)) }); return new Promise((res, rej) => { B.answer = res; B.cut = rej; }); };
  F.run(frag, B);
  const cm = D.els['#campMain']._ls, sv = D.$('#pSave'); sv.id = 'pSave'; sv.closest = () => null;
  const type = (key, k, v) => { const cls = new Set(); cm.input({ target: { id: '', value: v, dataset: { pk: k }, classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)) }, closest: () => ({ dataset: { key }, querySelector: () => null }) } }); };
  const press = () => { if (!sv.disabled) cm.click({ target: sv }); }; /* 잠긴 단추는 누름을 받지 않음 */
  return { B, D, type, press, sv, msg: () => D.$('#pMsg').textContent };
};
const saved = (p) => ({ ok: true, changed: 1, prices: p });
const P = (num, lv, val, o, at) => Object.assign({ campId: 'C1', num, level: lv, value: val, p1: '', p2: '', p3: '', p4: '', p5: '', fee: '', updatedAt: at }, o);
(async () => {
  /* 1) 저장 중에 다른 줄을 고침 */
  let t = mk();
  t.type('200|2|A', 'p1', '900'); ok(t.msg() === '1줄 바뀜' && !t.sv.disabled, '한 칸 고치면 「1줄 바뀜」 · 단추 켜짐');
  t.press(); ok(t.B.calls.length === 1 && t.B.calls[0].rows.length === 1 && t.B.calls[0].rows[0].p1 === '900' && t.B.calls[0].rows[0].seen === 't1', '고친 줄 하나를 보냄');
  t.type('201|2|A', 'p1', '777');
  ok(t.sv.disabled === true, '저장 중에 다른 칸을 고쳐도 [단가 저장]은 잠겨 있음');
  t.press(); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
  ok(t.msg() === '1줄 바뀜', '답이 온 뒤 그 사이 고친 줄은 「1줄 바뀜」으로 남음 (지금 「' + t.msg() + '」)');
  ok(t.sv.disabled === false && t.sv.textContent === '단가 저장', '단추가 다시 켜짐');
  ok(/저장했습니다/.test(t.B.toasts.join()) && /아직 저장 전/.test(t.B.toasts.join()), '안내: 저장했고 그 사이 고친 줄은 아직 저장 전');
  t.press();
  ok(t.B.calls.length === 2 && t.B.calls[1].rows.length === 1 && t.B.calls[1].rows[0].num === '201' && t.B.calls[1].rows[0].p1 === '777', '다시 누르면 남은 줄만 보냄');
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2'), P('201', 2, 'A', { p1: '777' }, 't3')])); await F.tick(20);
  ok(t.msg() === '' && t.sv.disabled === true && !/아직 저장 전/.test(t.B.toasts[t.B.toasts.length - 1]), '모두 저장되면 바뀐 줄 0 · 단추 꺼짐 · 보통 안내');
  /* 2) 저장 중에 같은 줄의 다른 칸을 고침 */
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press(); t.type('200|2|A', 'p3', '500');
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
  ok(t.msg() === '1줄 바뀜', '같은 줄의 다른 칸을 고친 것도 남음');
  t.press();
  { const r = t.B.calls[1] && t.B.calls[1].rows[0]; ok(!!r && r.p1 === '900' && r.p3 === '500' && r.seen === 't2', '다시 보낼 때 새로 받은 값 위에 고친 칸 · 새 시각으로'); }
  /* 3) 저장 중에 보낸 칸을 또 고침 */
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press(); t.type('200|2|A', 'p1', '950');
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
  ok(t.msg() === '1줄 바뀜', '보낸 칸을 그 사이 또 고쳤으면 남음');
  /* 4) 그 사이 아무것도 안 고침 — 예전과 같음 */
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press();
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
  ok(t.msg() === '' && t.sv.disabled === true && t.B.toasts.join() === '단가를 저장했습니다. (1줄)', '그 사이 안 고쳤으면 예전 그대로');
  /* 5) 거절 · 끊김 */
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press(); t.type('201|2|A', 'p1', '777');
  t.B.answer({ ok: false, msg: '먼저 수정됨' }); await F.tick(20);
  ok(t.msg() === '2줄 바뀜' && t.sv.disabled === false && t.B.toasts.join() === '먼저 수정됨', '서버가 거절하면 고친 것 모두 남고 단추가 다시 눌림');
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press(); t.type('201|2|A', 'p1', '777');
  t.B.cut(new Error('끊김')); await F.tick(20);
  ok(t.msg() === '2줄 바뀜' && t.sv.disabled === false, '끊겼을 때도 모두 남고 단추가 다시 눌림');
  /* 6) 저장 중에 캠프를 옮겨 새 캠프에서 고치던 것은 건드리지 않음 */
  t = mk();
  t.type('200|2|A', 'p1', '900'); t.press();
  t.B.curCamp = 'C2'; t.B.RT.prices.push(P('200', 2, 'A', { p1: '100' }, 'u1')); t.B.RT.prices[t.B.RT.prices.length - 1].campId = 'C2';
  t.type('200|2|A', 'p1', '900');
  t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
  t.press();
  { const c = t.B.calls[1]; ok(!!c && c.camp === 'C2' && c.rows.length === 1 && c.rows[0].p1 === '900' && c.rows[0].seen === 'u1', '그 사이 캠프를 옮겨 고치던 줄은 그대로 남아 새 캠프로 저장됨'); }
  ok.end();
})();
