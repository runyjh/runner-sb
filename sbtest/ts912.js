// S912: 올인원 정산 — 매입·매출 안에서 「20일 · 기사 지급」(입금확인)으로 옮기면 위 단계 표시 · 설명 줄이 앞 단계에 남던 것
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const src = F.fnSrc(ad, 'function stPnlTab(name) {');
ok(src.length > 100, '코드 조각: stPnlTab');
const mk = (st) => {
  const B = { steps: 0, pay: 0, other: [], STX: Object.assign({ edDirty: false, paneSeq: 1, month: '2026-11' }, st), confirm: () => true };
  const el = () => ({ classList: { toggle: () => {} }, dataset: {} });
  B.$ = el; B.$$ = () => [];
  B.stRenderSteps = () => { B.steps++; }; B.loadPay = () => { B.pay++; }; B.paintHelp = () => {};
  ['loadPnl', 'loadFund', 'loadBal', 'loadTaxPlan', 'loadEditor'].forEach((k) => { B[k] = () => { B.other.push(k); }; });
  B.BK = { dirty: () => false, drop: () => {}, load: () => { B.other.push('bank'); } };
  F.run(src + '\nscope.stPnlTab = stPnlTab;', B); return B;
};
let B = mk({ pnlT: 'fund' }); B.stPnlTab('pay');
ok(B.pay === 1 && B.STX.pnlT === 'pay', '입금확인 목록을 받음');
ok(B.steps === 1, '단계 표시를 다시 그림 (지금 ' + B.steps + '번)');
B = mk({ pnlT: 'pay' }); B.stPnlTab('fund');
ok(B.steps === 1 && B.other.join() === 'loadFund' && B.pay === 0, '다른 탭은 예전 그대로 한 번');
ok.end();
