// S520: 올인원 노선관리 — 노선을 골라 [정지] · [사용]을 두 번 누르면(더블 클릭) 요청이 두 번 가고, 정지일 때 「변경이력에 종료로 기록할까요?」를 두 번 묻던 것 → 보내는 동안 단추를 잠금.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const m = /\n  \$\('#campMain'\)\.addEventListener\('click', \(e\) => \{\n    if \(e\.target\.closest\('td\.ck, th\.ck'\)\) return;[\s\S]*?\n  \}\);\n/.exec(ad);
ok(!!m, '노선 표 누름 코드');
const go = async (act, answer) => {
  const D = F.dom(), btn = { dataset: { ract: act }, disabled: false };
  const B = { $: D.$, calls: [], asks: 0, toasts: [], rsel: new Set(['R1']), curCamp: 'C1', campById: () => ({ id: 'C1' }), patchRoute: () => {}, renderRoutes: () => {}, toast: (t) => B.toasts.push(t), lnAskEnd: () => { B.asks++; } };
  let done; B.api = (fn, ids, st) => { B.calls.push(fn + ':' + ids.join(',') + ':' + st); return new Promise((res, rej) => { const d = done; done = () => { if (d) d(); answer === 'cut' ? rej(new Error('끊김')) : res(answer); }; }); };
  F.run(m[0], B);
  const ev = { target: { closest: (sel) => (sel === '[data-ract]' ? btn : null) }, ctrlKey: false, metaKey: false };
  /* 실제 화면에서는 잠긴 단추가 누름을 받지 않음 → 여기서도 잠겨 있으면 안 누른 것으로 */
  const press = () => { if (!btn.disabled) D.els['#campMain']._ls.click(ev); };
  press(); press();
  done(); await F.tick(20);
  return { B, btn, press };
};
(async () => {
  let r = await go('bulk-off', { ok: true, routes: [{ id: 'R1' }] });
  ok(r.B.calls.length === 1, '[정지] 두 번 눌러도 요청은 한 번 (지금 ' + r.B.calls.length + '번)');
  ok(r.B.asks === 1, '「종료로 기록할까요?」도 한 번만 물음 (지금 ' + r.B.asks + '번)');
  r = await go('bulk-on', { ok: true, routes: [{ id: 'R1' }] });
  ok(r.B.calls.length === 1 && r.B.asks === 0, '[사용]도 한 번 · 종료는 묻지 않음');
  r = await go('bulk-off', { ok: false, msg: '안 됨' });
  ok(r.B.toasts.join() === '안 됨' && r.btn.disabled === false, '서버가 거절하면 안내 뒤 단추가 다시 눌림');
  r.press(); ok(r.B.calls.length === 2, '거절 뒤 다시 누르면 다시 보냄');
  r = await go('bulk-off', 'cut');
  ok(r.btn.disabled === false, '끊겼을 때도 단추가 다시 눌림');
  ok.end();
})();
