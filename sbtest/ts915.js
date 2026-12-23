// S915: 올인원 정산 — 달을 바꾸는 중(표가 뜨기 전)에 단계 · [이 달 마감] · [다시 계산] · 리포트를 누르면 앞 달을 다시 불러 되돌아가던 것 → 가는 중인 달(STX.want)을 적어 두고 그 달을 부름
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = F.read(root, 'Admin.html');
const ok = F.report();
const src = F.fnSrc(ad, 'function loadSettle(month, fresh) {');
ok(src.length > 200, '코드 조각: loadSettle');
const mk = () => {
  const B = { calls: [], pend: [], STX: { month: '2026-11', months: ['2026-10', '2026-11', '2026-12'], sum: { month: '2026-11' }, tab: 'list', seq: 0, want: '' } };
  B.api = (fn, m, fresh) => { B.calls.push([fn, m, fresh]); return new Promise((res) => B.pend.push({ m, res })); };
  B.$ = () => ({ innerHTML: '' }); B.ymTitle = (m) => m; B.toast = () => {};
  B.Date = Date;
  F.run(src + '\nscope.loadSettle = loadSettle;', B); return B;
};
const ans = (B, i) => { const p = B.pend[i]; p.res({ ok: true, month: p.m, months: B.STX.months, summary: { month: p.m }, items: [] }); return F.tick(5); };
(async () => {
  /* 11월을 보다가 12월로 — 답이 오기 전 */
  let B = mk(); B.STX.sum = null; B.loadSettle('2026-12');
  ok(B.calls[0][1] === '2026-12' && B.STX.want === '2026-12' && B.STX.month === '2026-11', '달을 바꾸면 가는 중인 달을 적어 둠');
  /* 화면의 「지금 달 다시 부르기」 다섯 곳은 가는 중인 달을 부름 */
  const sites = [
    "if (STX.sum) renderStList(); else loadSettle(STX.want || STX.month); }",
    "else if (tab === 'import') { if (!STX.sum) loadSettle(STX.want || STX.month); }",
    "return loadSettle(STX.want || STX.month); }",
    "$('#stRecalc').addEventListener('click', () => { if (stLeaveOk()) loadSettle(STX.want || STX.month, true); });",
    "const s = STX.sum; if (!s) { loadSettle(STX.want || STX.month); return toast('정산을 다시 불러왔습니다. 한 번 더 눌러 주세요.'); }",
    "const i = STX.months.indexOf(STX.want || STX.month) + n;",
  ];
  sites.forEach((t, i) => ok(ad.split(t).length === 2, '누름 ' + (i + 1) + ': 가는 중인 달로 (' + t.slice(0, 40) + '…)'));
  ok(!/loadSettle\(STX\.month\)\s*[;}]/.test(ad.replace(/STX\.sum = null; loadSettle\(STX\.month, true\)/g, '')), '「STX.month 만으로 다시 부르기」가 남아 있지 않음');
  /* 그때 단계를 누른 것과 같은 부름 */
  B.loadSettle(B.STX.want || B.STX.month);
  ok(B.calls[1][1] === '2026-12', '가는 중에 다시 부르면 12월을 부름 (예전: 11월로 되돌아감 — ' + B.calls[1][1] + ')');
  /* 달 없이 부름(예전 코드의 다시 부르기 모양 · 메뉴 다시 열기)도 가는 중인 달 */
  B.loadSettle();
  ok(B.calls[2][1] === '2026-12', '달 없이 불러도 가는 중인 달');
  await ans(B, 0); ok(B.STX.month === '2026-11' && !B.STX.sum, '앞서 떠난 답은 버림 (그대로)');
  await ans(B, 2); ok(B.STX.month === '2026-12' && B.STX.sum && B.STX.sum.month === '2026-12' && B.STX.want === '', '답이 오면 12월이 뜨고 적어 둔 것을 비움');
  /* 다 뜬 뒤의 [다시 계산] · 다른 달 고르기는 예전 그대로 */
  B.loadSettle(B.STX.want || B.STX.month, true); ok(B.calls[3][1] === '2026-12' && B.calls[3][2] === true, '뜬 뒤 [다시 계산] = 지금 달');
  await ans(B, 3);
  B.STX.sum = null; B.loadSettle('2026-10'); ok(B.calls[4][1] === '2026-10', '다른 달 고르기');
  /* 못 받았을 때: 고른 달이 남아 [다시 계산]이 그 달을 부름 · 다시 앞 달을 고르면 앞 달 */
  B.pend[4].res({ ok: false, msg: 'x' }); await F.tick(5);
  ok(B.STX.want === '2026-10' && B.STX.month === '2026-12', '못 받으면 고른 달을 그대로 적어 둠');
  B.loadSettle('2026-12'); ok(B.calls[5][1] === '2026-12' && B.STX.want === '2026-12', '그 뒤 앞 달을 다시 고르면 앞 달');
  ok.end();
})();
