// (S448) 정산관리 › 조정(공제 · 가감 / 가불금 / 품앗이 · 용차 …) 표를 저장한 뒤에도 위 카드와 단계 줄이 저장 전 건수(「0 · 이 달 없음」 · 「조정 0건」)로 남고,
//  연간 추이도 저장 전 값을 기억해 쓰던 것 → 저장하면 카드를 새로 받고(보일 때만) · 다시 받은 정산 요약에 새 시각을 붙임
//  사용: node sbtest/ts448.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const i0 = A.indexOf("    if (e.target.id === 'edSave') {"), i1 = A.indexOf("}).catch(() => { b.disabled = false; });", i0);
const src = i0 > 0 && i1 > i0 ? A.slice(i0, i1) + "}).catch(() => { b.disabled = false; });\n    }" : '';
(async () => {
  ok(!!src, '0 저장 단추 조각을 찾음');
  const run = async (hidden) => {
    const dom = D.dom(), calls = [], btn = { id: 'edSave', disabled: false };
    if (hidden) dom.$('#stAdjCards').classList.add('hidden');
    const STX = { month: '2026-11', sumAt: 111, edDirty: true, table: { name: 'adjust', cols: [{ k: 'name' }, { k: 'amt' }], seen: 's' }, edRows: [{ name: '기사0 (d0)', amt: '50,000' }], sum: { old: 1 } };
    const base = { $: dom.$, STX, e: { target: btn }, toast: () => {}, renderEditor: () => {}, loadEditor: () => {}, paintStInfo: () => calls.push('paint'), loadAdjCards: () => calls.push('cards:' + (STX.sum && STX.sum.fresh ? 'sum' : 'nosum') + ':' + (STX.sumAt !== 111 ? 'newAt' : 'oldAt')),
      api: (fn) => { calls.push(fn); return Promise.resolve(fn === 'adm_stlTableSave' ? { ok: true, rows: 1, table: { ok: true, name: 'adjust', cols: STX.table.cols, rows: [{ name: '기사0 (d0)', amt: '50000' }] } } : { ok: true, summary: { fresh: 1 }, pnl: null }); } };
    D.run(src, base); await D.tick(30);
    return { calls, STX };
  };
  const a = await run(false);
  ok(a.calls.indexOf('cards:sum:newAt') >= 0 && a.calls.indexOf('cards:nosum:oldAt') < 0 && a.calls.indexOf('cards:nosum:newAt') < 0, '1 조정 카드가 보일 때 저장하면 카드를 새로 받음 — 정산 요약을 다시 받은 뒤에(단계 줄이 「—」로 비지 않게) · 새 시각으로 — ' + a.calls.join(' · '));
  ok(a.STX.sumAt !== 111 && a.STX.sum && a.STX.sum.fresh === 1, '2 다시 받은 정산 요약에 새 시각 (연간 추이 · 카드가 저장 전 값을 기억해 쓰지 않음)');
  const b = await run(true);
  ok(!b.calls.some((c) => /^cards:/.test(c)) && b.calls.indexOf('adm_stlMonth') >= 0, '3 카드가 안 보이는 표(설정 쪽)에서는 카드를 받지 않음 · 요약은 그대로 다시 받음');
  ok.end();
})();
