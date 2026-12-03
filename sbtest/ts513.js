// S513: 올인원 노선관리 › 수행률 — 허위배송 「의심 건」 파일(또는 허위배송 + 의심 건)을 저장한 뒤 화면이 「주간 수행률」 탭으로 가던 것.
//   저장한 종류가 하나면 그 탭으로 가는데, 의심 건의 종류 이름(fc)은 탭 이름이 아니라 첫 탭(주간 수행률)으로 떨어졌음 → 의심 건은 허위배송 탭(fk).
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const m = /\n  \$\('#rpMuOk'\)\.addEventListener\('click', async \(\) => \{[\s\S]*?\n  \}\);\n/.exec(ad);
ok(!!m, '[모두 저장] 코드');
const go = async (kindsIn, tab0) => {
  const D = F.dom(), RP = { tab: tab0 }, sw = [];
  const M = { items: kindsIn.map((k) => ({ kind: k, on: true, file: k + '.xlsx' })), busy: false };
  F.run(m[0], { rpMu: M, $: D.$, RP, currentView: 'route', rpMuPaint: () => {}, toast: () => {}, rpMuSave: async () => '저장됨', switchView: (v) => sw.push(v),
    loadSla: async () => {}, loadFb: async () => {}, loadPk: async () => {}, loadPkm: () => {}, loadPerf: async () => {} });
  await D.els['#rpMuOk']._ls.click();
  return { tab: RP.tab, sw };
};
(async () => {
  let r = await go(['fc'], 'wk'); ok(r.tab === 'fk' && r.sw.join() === 'perf', '의심 건만 저장 → 허위배송 탭 (지금 ' + r.tab + ')');
  r = await go(['fk', 'fc'], 'wk'); ok(r.tab === 'fk', '허위배송 + 의심 건 → 허위배송 탭 (지금 ' + r.tab + ')');
  r = await go(['fk'], 'wk'); ok(r.tab === 'fk', '허위배송만 → 허위배송 탭 (그대로)');
  r = await go(['wk'], 'sla'); ok(r.tab === 'wk', '주간 수행률만 → 주간 수행률 탭 (그대로)');
  r = await go(['pk'], 'wk'); ok(r.tab === 'pk', '피크만 → 피크 탭 (그대로)');
  r = await go(['wk', 'sla'], 'sla'); ok(r.tab === 'sla', '종류가 둘이면 보던 탭 그대로');
  r = await go(['wk', 'fc'], 'mail'); ok(r.tab === 'mail', '주간 수행률 + 의심 건 → 보던 탭 그대로');
  ok.end();
})();
