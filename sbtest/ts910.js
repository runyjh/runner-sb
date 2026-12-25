// S910: 올인원 정산 — 매입·매출 안쪽 탭 / 정산 설정 안쪽 탭 사이를 옮길 때 「저장하지 않은 변경이 있습니다」 확인이 한 번도 안 뜨고 치던 줄이 말없이 사라지던 것
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const src = F.fnSrc(ad, 'function stGo(code) {');
ok(src.length > 100, '코드 조각: stGo');
const head = (name, key) => { const a = ad.indexOf('function ' + name + '('), l = ad.slice(a, ad.indexOf('STX.paneSeq', a)); return new RegExp("if \\(\\(?STX\\." + key + " !== name && \\(?STX\\.edDirty\\b[^\\n]*!confirm\\(").test(l); };
ok(head('stPnlTab', 'pnlT') && head('stCfgTab', 'cfg'), '안쪽 탭 함수는 「지금 탭 ≠ 갈 탭」일 때 저장 전 변경을 물음 (그대로)');
const mk = (st) => {
  const B = { log: [], STX: Object.assign({ edDirty: true }, st) };
  B.stPnlTab = (n) => { B.log.push(['pnl', n, B.STX.pnlT !== n && B.STX.edDirty]); };
  B.stCfgTab = (n) => { B.log.push(['cfg', n, B.STX.cfg !== n && B.STX.edDirty]); };
  B.stShowTab = (t) => { B.log.push(['tab', t, B.STX.pnlT, B.STX.cfg]); };
  B.$ = () => null;
  F.run(src + '\nscope.stGo = stGo;', B); return B;
};
let B = mk({ tab: 'pnl', pnlT: 'expense' }); B.stGo('pnl:tax');
ok(B.log.length === 1 && B.log[0][0] === 'pnl' && B.log[0][1] === 'tax' && B.log[0][2] === true, '매입·매출: 이 달 지출에서 줄을 치다가 세금 일정으로 → 확인을 물을 조건이 됨 (' + JSON.stringify(B.log) + ')');
ok(B.STX.pnlT === 'expense', '묻기 전에는 지금 탭 표시를 바꾸지 않음');
B = mk({ tab: 'cfg', cfg: 'items' }); B.stGo('cfg:kinds');
ok(B.log.length === 1 && B.log[0][0] === 'cfg' && B.log[0][2] === true && B.STX.cfg === 'items', '정산 설정: 항목 표를 고치다가 다른 표로 → 확인을 물을 조건이 됨 (' + JSON.stringify(B.log) + ')');
B = mk({ tab: 'pnl', pnlT: 'tax' }); B.stGo('pnl:tax');
ok(B.log[0][2] === false, '같은 탭을 다시 누르면 묻지 않음');
B = mk({ tab: 'list', pnlT: 'fund', edDirty: false }); B.stGo('pnl:tax');
ok(B.log.length === 1 && B.log[0][0] === 'tab' && B.log[0][1] === 'pnl' && B.log[0][2] === 'tax', '다른 묶음에서 들어올 때는 예전 그대로 (갈 탭을 적고 묶음을 엶)');
B = mk({ tab: 'list', cfg: 'config', edDirty: false }); B.stGo('cfg:items');
ok(B.log[0][0] === 'tab' && B.log[0][1] === 'cfg' && B.log[0][3] === 'items', '설정도 다른 묶음에서 들어올 때는 예전 그대로');
ok.end();
