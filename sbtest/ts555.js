// S555: 기사앱 품앗이 일감 상세 — 받는 사이 다른 일감을 열면 늦게 온 앞 일감이 지금 일감 자리에 그려져,
//   그 화면에서 누른 지원 · 지원 취소 · 모집 마감 · 일감 취소가 다른 일감(pmCurId)에 들어가던 것 (게시글 S419 와 같은 모양)
//   + 첨부 이미지 보기 · 내 품앗이 목록(올린 · 지원한 · 완료한)도 늦게 온 앞 답을 버림
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const src = F.read(root, 'Index.html'), ok = F.report();
const mk = () => {
  const D = F.dom(), B = { calls: [], drawn: [], fails: 0, net: 0 };
  const base = { $: D.$, pmCurId: '', pmExt: false, pmPostOn: true, pmMineKind: 'posted', PM_MINE: { posted: ['올린', '', '없음'], applied: ['지원한', '', '없음'], done: ['완료한', '', '없음'] }, PM_MINE_OFFER: {},
    pmTok: () => 'T', pmOk: (r) => !!(r && r.ok), pmShown: (j) => j, escH: (v) => String(v), pmCardHtml: (j) => '[' + j.id + ']',
    renderPmDetail: (j) => { B.drawn.push(j.id); D.$('#pmDet').innerHTML = 'JOB:' + j.id; }, failBox: (sel) => { B.fails++; D.$(sel).innerHTML = 'FAIL'; }, netErr: () => { B.net++; },
    api: (fn, tok, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); }) };
  return { D, B, base };
};
(async () => {
  const det = F.fnSrc(src, '  function loadPmDetail() {'), mine = F.fnSrc(src, '  function loadPmMine() {');
  ok(!!det && !!mine, '일감 상세 · 내 품앗이 목록 코드를 찾음');
  if (!det || !mine) return ok.end();
  // ① 일감 A 를 여는 사이 B 를 엶 → B 답이 먼저, A 답이 늦게
  let x = mk(); F.run(det + '; scope.go = loadPmDetail;', x.base);
  x.base.pmCurId = 'A'; x.base.go(); x.base.pmCurId = 'B'; x.base.go();
  x.B.calls[1].res({ ok: true, job: { id: 'B' } }); await F.tick();
  x.B.calls[0].res({ ok: true, job: { id: 'A' } }); await F.tick();
  ok(x.D.$('#pmDet').innerHTML === 'JOB:B' && x.B.drawn.join() === 'B', '늦게 온 앞 일감(A)은 버리고 지금 일감(B)이 그대로 보임 — 실제: ' + x.D.$('#pmDet').innerHTML);
  // ② 앞 일감 요청이 끊겨도 지금 일감 화면을 「불러오지 못했습니다」로 덮지 않음
  x = mk(); F.run(det + '; scope.go = loadPmDetail;', x.base);
  x.base.pmCurId = 'A'; x.base.go(); x.base.pmCurId = 'B'; x.base.go();
  x.B.calls[1].res({ ok: true, job: { id: 'B' } }); await F.tick();
  x.B.calls[0].rej(new Error('net')); await F.tick();
  ok(x.D.$('#pmDet').innerHTML === 'JOB:B' && x.B.fails === 0, '앞 일감 요청이 끊겨도 지금 일감은 그대로 — 실제: ' + x.D.$('#pmDet').innerHTML);
  // ③ 같은 일감은 예전 그대로 (그려짐 · 끊기면 안내)
  x = mk(); F.run(det + '; scope.go = loadPmDetail;', x.base);
  x.base.pmCurId = 'A'; x.base.go(); x.B.calls[0].res({ ok: true, job: { id: 'A' } }); await F.tick();
  ok(x.D.$('#pmDet').innerHTML === 'JOB:A', '같은 일감이면 예전 그대로 그려짐');
  x = mk(); F.run(det + '; scope.go = loadPmDetail;', x.base);
  x.base.pmCurId = 'A'; x.base.go(); x.B.calls[0].rej(new Error('net')); await F.tick();
  ok(x.D.$('#pmDet').innerHTML === 'FAIL' && x.B.net === 1, '같은 일감 요청이 끊기면 예전 그대로 안내');
  // ④ 첨부 이미지 보기: 받는 사이 다른 일감을 열면 앞 일감 사진을 안 넣음
  const a = src.indexOf("    if (act === 'attach') {"), b = src.indexOf('\n  });', a);
  const att = src.slice(a, b);
  ok(a > 0 && /id0 !== pmCurId/.test(att), '첨부 이미지 보기도 늦게 온 앞 일감 답을 버림');
  // ⑤ 내 품앗이 목록: 올린 → 지원한 으로 바꿔 연 뒤 늦게 온 「올린」 목록이 덮지 않음
  x = mk(); x.D.$('#v-pmmine').classList.add('x'); F.run(mine + '; scope.go = loadPmMine;', x.base);
  x.base.pmMineKind = 'posted'; x.base.go(); x.base.pmMineKind = 'applied'; x.base.go();
  x.B.calls[1].res({ ok: true, jobs: [{ id: 'AP1' }] }); await F.tick();
  x.B.calls[0].res({ ok: true, jobs: [{ id: 'PO1' }] }); await F.tick();
  ok(x.D.$('#pmmList').innerHTML === '[AP1]', '늦게 온 앞 목록은 버림 — 실제: ' + x.D.$('#pmmList').innerHTML);
  x = mk(); F.run(mine + '; scope.go = loadPmMine;', x.base);
  x.base.go(); x.B.calls[0].res({ ok: true, jobs: [{ id: 'PO1' }] }); await F.tick();
  ok(x.D.$('#pmmList').innerHTML === '[PO1]', '한 번만 열면 예전 그대로');
  ok.end();
})();
