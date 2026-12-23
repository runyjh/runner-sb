// (S926) 기사앱 내 정보 수정: 화면을 나갔다 다시 열면 먼저 보낸 요청의 늦은 답이 양식을 다시 그려 치던 글을 지우던 것 → 가장 나중에 연 것의 답만 받음
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ix = F.read(root, 'Index.html');
const ok = F.report();
const fn = F.fnSrc(ix, 'function openMyEdit() {');
ok(!!fn && fn.indexOf('api_myProfile') > 0, '코드 조각: 내 정보 수정 열기');
const mk = () => {
  const B = { calls: [], drawn: 0, fail: 0, ME: { gen: 0, v: null } };
  B.$ = () => ({ innerHTML: '', textContent: '' });
  B.api = (f) => new Promise((res) => { B.calls.push({ f, res }); });
  B.pmOk = (r) => !!(r && r.ok); B.pmTok = () => 't'; B.meRender = () => { B.drawn++; }; B.stuckFail = () => { B.fail++; };
  F.run(fn + '\nscope.openMyEdit = openMyEdit;', B); return B;
};
(async () => {
  let B = mk(); B.openMyEdit(); await F.tick(5);
  B.calls[0].res({ ok: true, name: '기사0' }); await F.tick(10);
  ok(B.drawn === 1 && B.ME.v && B.ME.v.name === '기사0', '한 번 열면 받은 내 정보로 그림 (예전과 같음)');
  B = mk(); B.openMyEdit(); await F.tick(5); B.openMyEdit(); await F.tick(5);
  B.calls[1].res({ ok: true, name: '새 답' }); await F.tick(10);
  ok(B.drawn === 1, '다시 연 것의 답으로 그림');
  B.calls[0].res({ ok: true, name: '늦은 답' }); await F.tick(10);
  ok(B.drawn === 1 && B.ME.v.name === '새 답', '먼저 보낸 요청의 늦은 답은 버림 — 치던 칸을 다시 그리지 않음 (그린 횟수 ' + B.drawn + ')');
  B = mk(); B.openMyEdit(); await F.tick(5); B.openMyEdit(); await F.tick(5);
  B.calls[0].res({ ok: false }); await F.tick(10);
  ok(B.fail === 0, '늦은 실패 답도 지금 화면을 건드리지 않음');
  ok.end();
})();
