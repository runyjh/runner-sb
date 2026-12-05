// S580: 올인원 배번호 신청 창의 단추(제출 완료 · 허가 · 반려 · 알림 보내기 · 서류 지우기 · 삭제) — 답을 기다리는 사이 창을 닫았거나 다른 신청을 열면, 늦게 온 답이 지금 창을 앞 신청으로 덮어 그리던 것(닫아 둔 창은 「열린 신청」으로 되살아남) · 삭제 답이 지금 연 다른 신청 창을 닫던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const h = F.fnSrc(ad, "$('#bBody').addEventListener('click', (e) => {"), st = F.fnSrc(ad, 'function bibStatus(action, value, msg) {'), dr = F.fnSrc(ad, 'function bibDraw(id, r) {');
ok(!!h && !!st, '코드 조각: 신청 창 단추');
const frag = dr + '\n' + st + '\n' + h + ');';
const mk = () => {
  const D = F.dom();
  const A = () => ({ ok: true, app: { id: 'A', name: '가', kind: '신규', status: '작성' } });
  const B = { calls: [], toasts: [], drawn: [], patched: [], closed: 0, bdirty: {}, bcur: A(), bapps: [{ id: 'A', status: '작성' }, { id: 'B', status: '작성' }], bcounts: { all: 2, 작성: 2 },
    toast: (t) => B.toasts.push(t), $: D.$, confirm: () => true, renderBTabs: () => {}, renderBRows: () => {},
    renderBib: (r) => { B.drawn.push(r.app.id); B.bcur = r; }, patchBib: (x) => B.patched.push(x.id), closeBib: () => { B.closed++; B.bcur = null; } };
  B.api = (fn, id) => new Promise((res, rej) => { B.calls.push({ fn, id, res, rej }); });
  F.run(frag, B);
  const press = (act) => { const btn = { dataset: { bact: act, k: 'x' }, disabled: false }; D.$('#bBody')._ls.click({ target: { closest: (s) => (s === '[data-bact]' ? btn : null) } }); };
  const other = () => { B.bcur = { ok: true, app: { id: 'B', name: '나', kind: '신규', status: '작성' } }; };
  return { B, press, other, A };
};
(async () => {
  for (const [act, fn] of [['submit', 'adm_bibStatus'], ['mailnoti', 'adm_bibNotify'], ['docdel', 'adm_bibDocUp'], ['reopen', 'adm_bibStatus']]) {
    let t = mk();
    t.press(act); await F.tick(5);
    ok(t.B.calls.length === 1 && t.B.calls[0].fn === fn && t.B.calls[0].id === 'A', act + ': 누른 신청으로 보냄');
    t.B.calls[0].res(t.A()); await F.tick(10);
    ok(t.B.drawn.join() === 'A' && t.B.patched.join() === 'A', act + ': 보통 때는 창을 새로 그림');
    t = mk();
    t.press(act); await F.tick(5); t.other(); t.B.calls[0].res(t.A()); await F.tick(10);
    ok(!t.B.drawn.length && t.B.bcur.app.id === 'B' && t.B.patched.join() === 'A', act + ': 그 사이 다른 신청을 열었으면 그 창을 덮어 그리지 않고 목록 줄만 고침 (그려짐 ' + t.B.drawn.join() + ')');
    t = mk();
    t.press(act); await F.tick(5); t.B.bcur = null; t.B.calls[0].res(t.A()); await F.tick(10);
    ok(!t.B.drawn.length && t.B.bcur === null, act + ': 그 사이 창을 닫았으면 「열린 신청」으로 되살리지 않음');
  }
  let t = mk();
  t.press('delete'); await F.tick(5); t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 1 && t.B.bapps.length === 1 && t.B.bapps[0].id === 'B', '삭제: 보통 때는 창을 닫고 목록에서 뺌');
  t = mk();
  t.press('delete'); await F.tick(5); t.other(); t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.B.closed === 0 && t.B.bcur && t.B.bcur.app.id === 'B' && t.B.bapps.length === 1, '삭제: 그 사이 연 다른 신청 창은 닫지 않음 · 목록에서는 뺌');
  ok.end();
})();
