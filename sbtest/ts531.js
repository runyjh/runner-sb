// S531: 올인원 정산관리 표 편집(조정 · 가불금 · 설정 표들) — [저장]을 누르고 답을 기다리는 사이 칸을 고치면 단추가 다시 켜지고(두 번 보내면 「다른 곳에서 먼저 고쳤습니다」), 답이 오면 표를 새로 받아 그려 그 사이 고친 칸이 「저장했습니다」와 함께 말없이 사라지던 것 · 그 사이 다른 표로 가면 그 표 자리에 방금 저장한 표가 그려지던 것 (S524~S530 과 같은 모양).
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('\n  function edMark() {'), z = ad.indexOf('\n  // ── 명세서 ──', a + 1);
ok(a > 0 && z > a, '코드 조각: 표 편집 저장');
ok((ad.match(/id="edSave"' \+ \(STX\.edDirty && !STX\.edSaving \? '' : ' disabled'\)/g) || []).length === 2 && !/id="edSave"' \+ \(STX\.edDirty \? '' : ' disabled'\)/.test(ad), '표를 다시 그릴 때도 저장 중이면 [저장]은 꺼진 채로 (두 곳)');
const frag = ad.slice(a, z);
const cols = [{ k: 'name', idk: 'acct' }, { k: 'amt' }, { k: 'memo' }];
const tbl = (seen, memo) => ({ ok: true, name: 'adjust', cols, seen, rows: [{ name: '기사0', acct: 'd0', amt: '-10000', memo }] });
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], draws: 0, loads: 0, toast: (t) => B.toasts.push(t), renderEditor: () => { B.draws++; }, loadEditor: () => { B.loads++; }, edFilter: () => {}, paintStInfo: () => {}, loadAdjCards: () => {},
    STX: { month: '2026-11', paneSeq: 1, sum: 1, edDirty: false, table: tbl('s1', '첫 메모'), edRows: [{ name: '기사0', acct: 'd0', amt: '-10000', memo: '첫 메모' }] } };
  B.api = (fn, ...args) => (fn === 'adm_stlMonth' ? Promise.resolve({ ok: false }) : new Promise((res, rej) => { B.calls.push({ fn, args: JSON.parse(JSON.stringify(args)), res, rej }); }));
  F.run(frag, B);
  const ed = D.$('#stEditor'), sv = D.$('#edSave'), un = D.$('#edUndo'); sv.id = 'edSave'; sv.closest = () => null; sv.disabled = true; un.id = 'edUndo'; un.closest = () => null; D.$('#stAdjCards').classList.add('hidden');
  const type = (k, v) => { const el = { dataset: { r: '0', k }, value: v, classList: { add: () => {}, remove: () => {}, toggle: () => {} } }; ed._ls.input({ target: { id: '', closest: (s) => (s === '[data-k]' ? el : null) } }); };
  const press = () => ed._ls.click({ target: sv }), undo = () => ed._ls.click({ target: un });
  return { B, sv, type, press, undo, memo: () => B.STX.edRows[0] && B.STX.edRows[0].memo };
};
(async () => {
  let t = mk();
  t.type('memo', '고친 메모'); ok(t.sv.disabled === false && t.B.STX.edDirty === true, '칸을 고치면 [저장]이 켜짐');
  t.press(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].args[2][0].memo === '고친 메모' && t.B.calls[0].args[3] === 's1' && t.sv.disabled === true, '표 전체를 보내고 단추를 잠금');
  t.type('memo', '저장 중에 고친 메모');
  ok(t.sv.disabled === true, '저장 중에 칸을 고쳐도 [저장]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, rows: 1, table: tbl('s2', '고친 메모') }); await F.tick(20);
  ok(t.memo() === '저장 중에 고친 메모' && t.B.draws === 0, '답이 온 뒤 그 사이 고친 칸이 남음 · 치던 표를 새로 그리지 않음 (지금 「' + t.memo() + '」 · 그림 ' + t.B.draws + '번)');
  ok(t.sv.disabled === false && t.B.STX.edDirty === true && /저장했습니다 \(1줄\)/.test(t.B.toasts.join()) && /아직 저장 전/.test(t.B.toasts.join()), '단추가 다시 켜지고 「아직 저장 전」 안내');
  ok(t.B.STX.table.seen === 's2' && t.B.STX.table.rows[0].memo === '고친 메모' && t.B.STX.sum === null, '서버가 준 새 표(판 표시 · 되돌리기 기준)는 받아 둠');
  t.press(); await F.tick(5);
  ok(t.B.calls.length === 2 && t.B.calls[1].args[2][0].memo === '저장 중에 고친 메모' && t.B.calls[1].args[3] === 's2', '다시 누르면 새 판 표시로 남은 것을 보냄 (「먼저 고쳤습니다」가 안 뜨게)');
  t.B.calls[1].res({ ok: true, rows: 1, table: tbl('s3', '저장 중에 고친 메모') }); await F.tick(20);
  ok(t.B.draws === 1 && t.B.STX.edDirty === false && t.memo() === '저장 중에 고친 메모' && !/아직 저장 전/.test(t.B.toasts.slice(-1)[0]), '그 사이 안 고쳤으면 예전 그대로 새 표를 그림');
  /* 저장 중에 [되돌리기] */
  t = mk(); t.type('memo', '고친 메모'); t.press(); await F.tick(5); t.undo();
  t.B.calls[0].res({ ok: true, rows: 1, table: tbl('s2', '고친 메모') }); await F.tick(20);
  ok(t.memo() === '첫 메모' && t.B.STX.edDirty === true && /아직 저장 전/.test(t.B.toasts.join()), '저장 중에 [되돌리기]를 눌렀으면 「되돌림」이 저장 전으로 남음 (지금 「' + t.memo() + '」)');
  /* 거절 · 끊김 */
  t = mk(); t.type('memo', '고친 메모'); t.press(); await F.tick(5); t.type('memo', '또 고침');
  t.B.calls[0].res({ ok: false, msg: '마감된 달' }); await F.tick(20);
  ok(t.memo() === '또 고침' && t.sv.disabled === false && t.B.toasts.join() === '마감된 달' && t.B.draws === 0, '거절이면 그대로 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '거절 뒤 다시 누르면 보냄');
  t = mk(); t.type('memo', '고친 메모'); t.press(); await F.tick(5); t.type('memo', '또 고침');
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.memo() === '또 고침' && t.sv.disabled === false, '끊기면 그대로 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '끊긴 뒤 다시 누르면 보냄 (잠금이 남지 않음)');
  /* 저장 중에 다른 표로 감 */
  t = mk(); t.type('memo', '고친 메모'); t.press(); await F.tick(5);
  const other = { ok: true, name: 'advance', cols: [{ k: 'name' }], seen: 'o1', rows: [] }, oRows = [];
  t.B.STX.paneSeq++; t.B.STX.table = other; t.B.STX.edRows = oRows; t.B.STX.edDirty = false;
  t.B.calls[0].res({ ok: true, rows: 1, table: tbl('s2', '고친 메모') }); await F.tick(20);
  ok(t.B.STX.table === other && t.B.STX.edRows === oRows && t.B.draws === 0 && t.B.loads === 0, '그 사이 다른 표로 갔으면 그 표를 방금 저장한 표로 덮지 않음 (지금 표 ' + t.B.STX.table.name + ' · 그림 ' + t.B.draws + '번)');
  ok(/저장했습니다 \(1줄\)/.test(t.B.toasts.join()) && !/아직 저장 전/.test(t.B.toasts.join()) && t.B.STX.sum === null, '그래도 저장 안내는 뜨고 정산 요약은 새로 받게 함');
  t.B.STX.edRows = [{ name: '' }]; t.type('name', '기사1'); ok(t.sv.disabled === false, '옮겨 간 표에서도 답이 온 뒤에는 [저장]이 정상으로 켜짐');
  ok.end();
})();
