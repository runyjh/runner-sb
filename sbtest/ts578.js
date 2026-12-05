// S578: 올인원 배번호 신청 창 — 신청을 눌러 받아 오는 사이 창을 닫고 다른 신청을 열면, 늦게 온 앞 신청의 답이 지금 창을 덮어 그리던 것 (닫아 둔 뒤에 온 답도 「열린 신청」으로 남아, 나중에 사업자 정보를 저장하면 그 창이 다시 열림) · 앞 신청의 거절 답이 지금 창을 닫던 것
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const f1 = F.fnSrc(ad, 'function openBib(id) {'), f2 = F.fnSrc(ad, 'function closeBib(force) {');
ok(!!f1 && !!f2, '코드 조각: 신청 창 열기 · 닫기');
const frag = (/\n  let bibSeq = 0;/.test(ad) ? 'let bibSeq = 0;\n' : '') + f1 + '\n' + f2 + '\n; scope.openBib = openBib; scope.closeBib = closeBib;';
const mk = () => {
  const D = F.dom();
  const B = { calls: [], toasts: [], drawn: [], bdirty: {}, bcur: null, toast: (t) => B.toasts.push(t), $: D.$, confirm: () => true,
    showBibDrawer: () => { D.$('#bdrawer').classList.remove('hidden'); }, setBDirty: () => {}, renderBRows: () => {},
    renderBib: (r) => { B.drawn.push(r.app.id); B.bcur = r; D.$('#bTitle').textContent = r.app.id; } };
  B.api = (fn, id) => new Promise((res, rej) => { B.calls.push({ fn, id, res, rej }); });
  D.$('#bdrawer').classList.add('hidden'); D.$('#drawer').classList.add('hidden');
  F.run(frag, B);
  return { B, open: () => !D.$('#bdrawer').classList.contains('hidden') };
};
const app = (id) => ({ ok: true, app: { id } });
(async () => {
  let t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.calls[0].res(app('A')); await F.tick(10);
  ok(t.B.drawn.join() === 'A' && t.open(), '보통 때: 누른 신청이 그려짐');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.closeBib(); t.B.openBib('B'); await F.tick(5);
  t.B.calls[1].res(app('B')); await F.tick(10); t.B.calls[0].res(app('A')); await F.tick(10);
  ok(t.B.drawn.join() === 'B' && t.B.bcur.app.id === 'B', '닫고 다른 신청을 연 뒤 늦게 온 앞 신청은 버림 (그려진 순서 ' + t.B.drawn.join() + ')');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.closeBib(); await F.tick(5); t.B.calls[0].res(app('A')); await F.tick(10);
  ok(!t.B.drawn.length && t.B.bcur === null && !t.open(), '닫은 뒤에 온 답은 「열린 신청」으로 남지 않음');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.closeBib(); t.B.openBib('B'); await F.tick(5);
  t.B.calls[0].res({ ok: false, msg: '없는 신청' }); await F.tick(10);
  ok(t.open() && !t.B.toasts.length, '앞 신청의 거절 답이 지금 연 창을 닫지 않음');
  t.B.calls[1].res(app('B')); await F.tick(10); ok(t.B.drawn.join() === 'B', '지금 신청은 그대로 그려짐');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.closeBib(); t.B.openBib('B'); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(10);
  ok(t.open(), '앞 요청이 끊겨도 지금 연 창(받는 중)을 닫지 않음');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.calls[0].res({ ok: false, msg: '없는 신청' }); await F.tick(10);
  ok(!t.open() && t.B.toasts.join() === '없는 신청', '지금 신청이 거절되면 예전처럼 알리고 닫음');
  t = mk();
  t.B.openBib('A'); await F.tick(5); t.B.calls[0].rej(new Error('끊김')); await F.tick(10);
  ok(!t.open(), '지금 요청이 끊기면 예전처럼 닫음');
  ok.end();
})();
