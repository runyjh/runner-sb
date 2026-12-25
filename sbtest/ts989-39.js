// (S989-39) 단가 저장 · 전체 단가표 · 협상안: 보내는 사이 그 칸을 원래 값으로 되돌리면 말없이 사라지고 방금 보낸 값이 되던 것 → 「저장 전」으로 남김
//  사용: node sbtest/ts989-39.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path'), F = require('./_fakedom.js'), root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8'), ok = F.report();
const a = ad.indexOf("\n  const PKEYS = ['p1', 'p2', 'p3', 'p4', 'p5'];"), z = ad.indexOf('\n  /** 노선 수정 창: 이 노선에 걸린 구분2~5 단가 (보기 전용) */');
ok(a > 0 && z > a, '구분별 단가 코드 조각');
const frag = ad.slice(a, z);
const mkA = () => {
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
const cut = (from, to) => { const a = ad.indexOf(from), z = ad.indexOf(to, a + 1); ok(a > 0 && z > a, '코드 조각: ' + from.trim().slice(0, 30)); return ad.slice(a, z); };
const fragB = cut('\n  let xpOn = false, adirty = {}', '\n  function xpShow(on) {') + cut('\n  function xpStatus() {', '\n  // ───── 라우트 계보');
const mkB = () => {
  const D = F.dom();
  const price = (camp, num, p1, at) => ({ campId: camp, num, level: 2, value: 'A', p1, p2: '', p3: '', p4: '', p5: '', fee: '', updatedAt: at });
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], confirm: () => true, PKEYS: ['p1', 'p2', 'p3', 'p4', 'p5'], PLABEL: {}, GK: ['g1', 'g2', 'g3', 'g4', 'g5'], RVOL: null,
    RT: { prices: [price('C1', '200', '800', 't1'), price('C1', '201', '810', 't1'), price('C2', '300', '700', 'u1')] },
    sortedCamps: () => [{ id: 'C1', name: '군포1캠프' }, { id: 'C2', name: '인천7캠프' }], shortCamp: (x) => x, routesOf: () => [], moneyRaw: (v) => String(v || '').replace(/[,\s원₩]/g, ''), won: (v) => String(v),
    xpFee: () => '', xpBn: () => {}, xpRenderRows: () => { B.draws = (B.draws || 0) + 1; B.xpStatus(); }, toast: (t) => B.toasts.push(t) };
  B.origVal = (node, k) => (node.price ? String(node.price[k] || '') : '');
  B.priceNodes = (campId) => B.RT.prices.filter((p) => p.campId === campId).map((p) => ({ key: p.num + '|' + p.level + '|' + p.value, num: p.num, level: p.level, value: p.value, price: p }));
  B.api = (fn, camp, rows) => new Promise((res, rej) => { B.calls.push({ camp, rows: JSON.parse(JSON.stringify(rows)), res, rej }); });
  F.run(fragB + '\n scope.xpStatus = xpStatus;', B);
  const al = D.els['#allPrices']._ls, sv = D.$('#xpSave'); sv.id = 'xpSave'; sv.closest = () => null;
  const type = (ak, k, v) => al.input({ target: { id: '', value: v, dataset: { xpk: k }, classList: { toggle: () => {} }, closest: () => ({ dataset: { ak }, querySelector: () => null }) } });
  const press = () => { if (!sv.disabled) al.click({ target: sv }); };
  return { B, type, press, sv, msg: () => D.$('#xpMsg').textContent, price };
};
const fragC = F.fnSrc(ad, 'function ngSave()') + F.fnSrc(ad, 'function ngEdit(') + '\nscope.ngEdit = ngEdit; return ngSave;';
const mkC = () => { const pend = [], B = { NG: { ed: { 'c1|101A': { p1: '930' }, 'c1|103C': { fee: '5' } }, busy: false, meta: {}, metaDirty: true, plan: { 2027: { rows: {}, meta: {} } }, bd: {}, base: '2026', err: {} }, RTV: { tab: 'fee' }, toasts: [], pend };
  B.ngTarget = () => '2027'; B.ngRows = () => Object.keys(B.NG.ed).map((k) => ({ campId: 'c1', num: k.slice(3, 6), level: 2, value: k.slice(6), newP1: B.NG.ed[k].p1 || '', fee: B.NG.ed[k].fee || '' }));
  B.feKpi = () => {}; B.feList = () => []; B.feRender = () => {}; B.toast = (m) => B.toasts.push(m);
  B.ngSetPlan = (g) => { B.NG.plan[g.year] = { rows: g.rowsByKey, meta: {} }; };
  B.api = (fn, t, rows) => new Promise((res) => pend.push({ fn, rows, res }));
  B.ngSave = F.run(fragC, B); return B; };
(async () => {
  { const t = mkA(); t.type('200|2|A', 'p1', '900'); t.press(); t.type('200|2|A', 'p1', '800'); t.B.answer(saved([P('200', 2, 'A', { p1: '900' }, 't2')])); await F.tick(20);
    ok(t.msg() === '1줄 바뀜', '구분별 단가: 보내는 사이 되돌린 칸이 「1줄 바뀜」으로 남음 (' + t.msg() + ')'); t.press();
    ok(t.B.calls.length === 2 && t.B.calls[1].rows[0].p1 === '800', '다시 누르면 되돌린 값이 감'); t.B.answer(saved([P('200', 2, 'A', { p1: '800' }, 't3')])); await F.tick(20); ok(t.msg() === '', '끝나면 0줄'); }
  { const t = mkA(); t.type('200|2|A', 'p1', '900'); t.press(); t.type('200|2|A', 'p1', '800'); t.B.answer({ ok: false, msg: 'x' }); await F.tick(20); ok(t.msg() === '', '구분별 단가: 저장이 안 됐으면 되돌린 칸은 바뀐 것 없음 (' + t.msg() + ')'); }
  { const t = mkA(); t.type('200|2|A', 'p1', '900'); t.press(); t.B.cut(new Error('x')); await F.tick(20); ok(t.msg() === '1줄 바뀜' && !t.sv.disabled, '끊기면 고친 칸은 그대로 · 단추 켜짐'); }
  { const t = mkB(); t.type('C1§200|2|A', 'p1', '900'); t.type('C2§300|2|A', 'p1', '750'); t.press(); await F.tick(5); t.type('C1§200|2|A', 'p1', '800'); t.type('C2§300|2|A', 'p1', '700');
    t.B.calls[0].res({ ok: true, changed: 1, prices: [t.price('C1', '200', '900', 't2'), t.price('C1', '201', '810', 't1')] }); await F.tick(20); t.B.calls[1].res({ ok: false, msg: 'x' }); await F.tick(20);
    ok(t.msg() === '1줄 바뀜', '전체 단가표: 저장된 캠프의 되돌린 칸만 남음 · 안 된 캠프는 바뀐 것 없음 (' + t.msg() + ')'); t.press(); await F.tick(5); ok(t.B.calls.length === 3 && t.B.calls[2].camp === 'C1' && t.B.calls[2].rows[0].p1 === '800', '다시 누르면 되돌린 값이 감'); }
  { const B = mkC(); B.NG.meta = { start: '2027-01-01', auto: false }; B.ngSetPlan = (g) => { B.NG.plan[g.year] = { rows: g.rowsByKey, meta: {} }; B.NG.meta = { start: '2027-01-01', auto: false }; }; const p = B.ngSave(); await F.tick(5);
    B.ngEdit('c1|101A', 'p1', ''); B.NG.meta = { start: '2027-03-01', auto: false }; B.pend[0].res({ ok: true, n: 2 }); await F.tick(5); B.pend[1].res({ ok: true, year: '2027', rowsByKey: { 'c1|101A': { newP1: '930' }, 'c1|103C': { fee: '5' } } }); await p; await F.tick(5);
    ok(JSON.stringify(B.NG.ed) === '{"c1|101A":{"p1":""}}', '협상안: 보내는 사이 지운 새 단가가 남음 ' + JSON.stringify(B.NG.ed)); ok(B.NG.meta.start === '2027-03-01' && B.NG.metaDirty === true, '협상안: 보내는 사이 고친 시작일이 남음 ' + JSON.stringify(B.NG.meta)); }
  { const t = mkA(); t.type('200|2|A', 'p1', '900'); t.press(); t.type('200|2|A', 'p1', '800'); t.B.cut(new Error('x')); await F.tick(20); ok(t.msg() === '1줄 바뀜', '(S989-41) 구분별 단가: 답을 못 받았으면(됐는지 모름) 되돌린 칸을 남김 (' + t.msg() + ')'); }
  { const t = mkB(); t.type('C1§200|2|A', 'p1', '900'); t.press(); await F.tick(5); t.type('C1§200|2|A', 'p1', '800'); t.B.calls[0].rej(new Error('x')); await F.tick(20); ok(t.msg() === '1줄 바뀜', '(S989-41) 전체 단가표: 답을 못 받았으면 되돌린 칸을 남김 (' + t.msg() + ')'); }
  ok.end();
})();
