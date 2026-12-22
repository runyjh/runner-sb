// S909: 올인원 정산 — 표를 [저장]한 직후 다른 달로 옮기면, 늦게 온 저장한 달의 요약이 새 달 화면(인원 · 금액 · 마감 단추 · 확인할 것)을 덮던 것
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const ln = ad.split('\n').filter((l) => l.indexOf("(S448) 저장한 뒤에도") >= 0 && l.indexOf("adm_stlMonth") >= 0);
const i = ad.split('\n').indexOf(ln[0]);
const prev = ad.split('\n')[i - 1];
ok(ln.length === 1, '코드 줄: 저장 뒤 요약 다시 받기');
const frag = 'scope.go = () => {\n' + (/const m9 = /.test(prev) ? prev + '\n' : '') + ln[0] + '\n};';
const mk = () => {
  const B = { calls: [], painted: 0, STX: { month: '2026-11', seq: 3, sum: null, pnl: null }, paintStInfo: () => { B.painted++; }, loadAdjCards: () => {}, Date };
  B.$ = () => ({ classList: { contains: () => true } });
  B.api = (fn, m) => new Promise((res) => { B.calls.push({ fn, m, res }); });
  F.run(frag, B); return B;
};
(async () => {
  let B = mk(); B.go(); await F.tick(5);
  ok(B.calls.length === 1 && B.calls[0].fn === 'adm_stlMonth' && B.calls[0].m === '2026-11', '저장한 달의 요약을 다시 물음');
  B.calls[0].res({ ok: true, summary: { month: '2026-11' }, pnl: { a: 1 } }); await F.tick(10);
  ok(B.STX.sum && B.STX.sum.month === '2026-11' && B.painted === 1, '그 달에 그대로 있으면 요약을 바꾸고 다시 그림');
  B = mk(); B.go(); await F.tick(5);
  B.STX.month = '2026-10'; B.STX.seq = 4; B.STX.sum = { month: '2026-10' };
  B.calls[0].res({ ok: true, summary: { month: '2026-11' }, pnl: { a: 1 } }); await F.tick(10);
  ok(B.STX.sum.month === '2026-10' && B.painted === 0, '그 사이 다른 달로 옮겼으면 늦게 온 답을 버림 (지금 요약 ' + B.STX.sum.month + ')');
  B = mk(); B.go(); await F.tick(5);
  B.STX.seq = 4; B.STX.sum = null;
  B.calls[0].res({ ok: true, summary: { month: '2026-11' } }); await F.tick(10);
  ok(B.STX.sum === null, '같은 달을 새로 불러오는 중이어도(다른 달로 가는 중) 덮지 않음');
  ok.end();
})();
