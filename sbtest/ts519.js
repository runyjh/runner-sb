// S519: 올인원 노선관리 › 노선 이관 미리보기 — 「옛 노선 단가 N줄을 새 노선으로 복사합니다. (군포1 단가가 다르면 …)」의 캠프 이름이 「군포1」로 박혀 있던 것 → 옮겨 갈 캠프 이름.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const src = F.fnSrc(ad, 'function paintRcPlan()');
ok(!!src, '미리보기 코드');
const paint = (toCamp, prices) => {
  const D = F.dom();
  const B = { $: D.$, esc: (x) => String(x), mdOf: (d) => String(d).slice(5).replace('-', '/'),
    RC: { plan: { from: { camp: '군포1캠프', codes: ['202AB'], num: '202' }, to: { camp: toCamp, code: '555AB', num: '555' }, date: '2026-12-10', drivers: [], backups: [], prices: prices, check: [], warnings: [] } } };
  F.run(src + '\n paintRcPlan();', B);
  return D.$('#rcPlan').innerHTML;
};
let h = paint('인천7캠프', { copy: true, from: 4, to: 0 });
ok(h.indexOf('옛 노선 단가 4줄을 새 노선으로 복사합니다. (인천7캠프 단가가 다르면 노선관리에서 고쳐 주세요)') >= 0, '옮겨 갈 캠프 이름으로 안내 (인천7캠프)');
ok(h.indexOf('군포1 단가가') < 0, '「군포1 단가가」가 박혀 있지 않음');
h = paint('군포1캠프', { copy: true, from: 2, to: 0 });
ok(h.indexOf('(군포1캠프 단가가 다르면') >= 0, '군포1 로 옮길 때는 군포1캠프');
h = paint('인천7캠프', { copy: false, from: 4, to: 3 });
ok(h.indexOf('새 노선에 단가가 이미 3줄 있어 복사하지 않습니다.') >= 0 && h.indexOf('단가가 다르면') < 0, '복사하지 않을 때 글은 그대로');
ok.end();
