// S525: 올인원 노선관리 › 전체 단가표 — S524 와 같은 모양: [단가 저장]을 누르고 답을 기다리는 사이 다른 칸을 고치면 단추가 다시 켜지고(두 번 보냄), 답이 오면 그 캠프의 고친 칸이 모두 비워져 그 사이 고친 것이 말없이 사라지던 것.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const cut = (from, to) => { const a = ad.indexOf(from), z = ad.indexOf(to, a + 1); ok(a > 0 && z > a, '코드 조각: ' + from.trim().slice(0, 30)); return ad.slice(a, z); };
const frag = cut('\n  let xpOn = false, adirty = {}', '\n  function xpShow(on) {') + cut('\n  function xpStatus() {', '\n  // ───── 라우트 계보');
const mk = () => {
  const D = F.dom();
  const price = (camp, num, p1, at) => ({ campId: camp, num, level: 2, value: 'A', p1, p2: '', p3: '', p4: '', p5: '', fee: '', updatedAt: at });
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], confirm: () => true, PKEYS: ['p1', 'p2', 'p3', 'p4', 'p5'], PLABEL: {}, GK: ['g1', 'g2', 'g3', 'g4', 'g5'], RVOL: null,
    RT: { prices: [price('C1', '200', '800', 't1'), price('C1', '201', '810', 't1'), price('C2', '300', '700', 'u1')] },
    sortedCamps: () => [{ id: 'C1', name: '군포1캠프' }, { id: 'C2', name: '인천7캠프' }], shortCamp: (x) => x, routesOf: () => [], moneyRaw: (v) => String(v || '').replace(/[,\s원₩]/g, ''), won: (v) => String(v),
    xpFee: () => '', xpBn: () => {}, xpRenderRows: () => { B.draws = (B.draws || 0) + 1; B.xpStatus(); }, toast: (t) => B.toasts.push(t) };
  B.origVal = (node, k) => (node.price ? String(node.price[k] || '') : '');
  B.priceNodes = (campId) => B.RT.prices.filter((p) => p.campId === campId).map((p) => ({ key: p.num + '|' + p.level + '|' + p.value, num: p.num, level: p.level, value: p.value, price: p }));
  B.api = (fn, camp, rows) => new Promise((res, rej) => { B.calls.push({ camp, rows: JSON.parse(JSON.stringify(rows)), res, rej }); });
  F.run(frag + '\n scope.xpStatus = xpStatus;', B);
  const al = D.els['#allPrices']._ls, sv = D.$('#xpSave'); sv.id = 'xpSave'; sv.closest = () => null;
  const type = (ak, k, v) => al.input({ target: { id: '', value: v, dataset: { xpk: k }, classList: { toggle: () => {} }, closest: () => ({ dataset: { ak }, querySelector: () => null }) } });
  const press = () => { if (!sv.disabled) al.click({ target: sv }); };
  return { B, type, press, sv, msg: () => D.$('#xpMsg').textContent, price };
};
(async () => {
  let t = mk();
  t.type('C1§200|2|A', 'p1', '900'); ok(t.msg() === '1줄 바뀜' && !t.sv.disabled, '한 칸 고치면 「1줄 바뀜」 · 단추 켜짐');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1 && t.B.calls[0].camp === 'C1' && t.B.calls[0].rows[0].p1 === '900', '고친 줄을 보냄');
  t.type('C1§201|2|A', 'p1', '777');
  ok(t.sv.disabled === true, '저장 중에 다른 칸을 고쳐도 [단가 저장]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, changed: 1, prices: [t.price('C1', '200', '900', 't2'), t.price('C1', '201', '810', 't1')] }); await F.tick(20);
  ok(t.msg() === '1줄 바뀜', '답이 온 뒤 그 사이 고친 줄은 남음 (지금 「' + t.msg() + '」)');
  ok(t.sv.disabled === false && /아직 저장 전/.test(t.B.toasts.join()), '단추가 다시 켜지고 「아직 저장 전」 안내');
  t.press(); await F.tick(5);
  { const c = t.B.calls[1]; ok(!!c && c.rows.length === 1 && c.rows[0].num === '201' && c.rows[0].p1 === '777' && c.rows[0].seen === 't1', '다시 누르면 남은 줄만 보냄'); }
  /* 캠프 둘을 차례로 보내는 사이 둘째 캠프 줄을 고침 */
  t = mk();
  t.type('C1§200|2|A', 'p1', '900'); t.type('C2§300|2|A', 'p1', '750'); t.press(); await F.tick(5);
  t.B.calls[0].res({ ok: true, changed: 1, prices: [t.price('C1', '200', '900', 't2'), t.price('C1', '201', '810', 't1')] }); await F.tick(20);
  ok(t.B.calls.length === 2 && t.B.calls[1].camp === 'C2' && t.B.calls[1].rows[0].p1 === '750', '둘째 캠프를 이어서 보냄');
  t.type('C2§300|2|A', 'p3', '50');
  t.B.calls[1].res({ ok: true, changed: 1, prices: [t.price('C2', '300', '750', 'u2')] }); await F.tick(20);
  ok(t.msg() === '1줄 바뀜', '둘째 캠프의 답을 기다리는 사이 고친 칸도 남음 (지금 「' + t.msg() + '」)');
  t.press(); await F.tick(5);
  { const c = t.B.calls[2]; ok(!!c && c.camp === 'C2' && c.rows[0].p1 === '750' && c.rows[0].p3 === '50' && c.rows[0].seen === 'u2', '다시 보낼 때 새로 받은 값 위에 고친 칸 · 새 시각으로'); }
  /* 그 사이 안 고침 · 거절 · 끊김은 예전과 같음 */
  t = mk();
  t.type('C1§200|2|A', 'p1', '900'); t.press(); await F.tick(5);
  t.B.calls[0].res({ ok: true, changed: 1, prices: [t.price('C1', '200', '900', 't2'), t.price('C1', '201', '810', 't1')] }); await F.tick(20);
  ok(t.msg() === '' && t.sv.disabled === true && t.B.toasts.join() === '단가를 저장했습니다. (1줄)', '그 사이 안 고쳤으면 예전 그대로');
  t = mk();
  t.type('C1§200|2|A', 'p1', '900'); t.press(); await F.tick(5); t.type('C1§201|2|A', 'p1', '777');
  t.B.calls[0].res({ ok: false, msg: '먼저 수정됨' }); await F.tick(20);
  ok(t.msg() === '2줄 바뀜' && t.sv.disabled === false && t.B.toasts.join() === '먼저 수정됨', '거절이면 모두 남고 단추가 다시 눌림');
  t = mk();
  t.type('C1§200|2|A', 'p1', '900'); t.press(); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.msg() === '1줄 바뀜' && t.sv.disabled === false && /끊겨/.test(t.B.toasts.join()), '끊기면 남고 단추가 다시 눌림');
  ok.end();
})();
