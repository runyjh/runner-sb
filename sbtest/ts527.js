// S527: 올인원 매입·매출 › 통장 내역 — [바뀐 분류 저장]: 단추를 잠그지 않아 두 번 보내지고, 답이 오면 목록을 새로 받아 그 사이 고친 분류 · 연결 이름 · 메모가 「N줄 분류를 저장했습니다」와 함께 말없이 사라지던 것. 답을 기다리는 사이 다른 탭(자금배분 등)으로 가면 그 탭 화면을 통장 내역이 덮어 그리던 것.
//  사용: node sbtest/ts527.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ad = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Admin.html'), ok = F.report();
const a = ad.indexOf("\n    function render() {\n      const el = $('#stPnl'), months = [...new Set(S.months.concat([S.month]))]"), z = ad.indexOf('\n    return { load, onFile, parseLines, parseSheets };', a + 1);
ok(a > 0 && z > a, '코드 조각: 통장 내역 목록');
const frag = ad.slice(a, z) + '\n scope.render = render;';
const rows = (n0, n1) => [{ key: 'k0', date: '2026-12-01', io: '출금', amt: 50000, memo: '주유소', kind: '', cat: '미분류', refName: '', note: n0 || '', status: '미분류' }, { key: 'k1', date: '2026-12-02', io: '출금', amt: 30000, memo: '식당', kind: '', cat: '미분류', refName: '', note: n1 || '', status: '미분류' }];
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], loads: 0, esc: (x) => String(x == null ? '' : x), wn: (n) => String(n), ymTitle: (m) => m, toast: (t) => B.toasts.push(t), confirm: () => true,
    STX: { paneSeq: 1, month: '2026-12' }, S: { month: '2026-12', months: ['2026-12'], rows: rows(), cats: ['미분류', '운영비'], sum: [], dirty: {} }, load: () => { B.loads++; } };
  B.api = (fn, month, list) => new Promise((res, rej) => { B.calls.push({ fn, list: JSON.parse(JSON.stringify(list)), res, rej }); });
  F.run(frag, B);
  const sv = D.$('#bkListSave'), lab = D.$('#bkDirty'), lr = D.$('#bkListRows');
  const draw = () => { sv.disabled = true; lab.textContent = ''; B.render(); }; /* 실제 화면은 다시 그릴 때 단추가 꺼진 채로 새로 생김 */
  draw();
  const note = (i, v) => lr._ls.change({ target: { value: v, dataset: { bklnote: String(i) } } });
  const cat = (i, v) => lr._ls.change({ target: { value: v, dataset: { bklcat: String(i) } } });
  const press = () => sv._ls.click({ target: sv });
  return { B, draw, note, cat, press, sv, msg: () => lab.textContent };
};
(async () => {
  let t = mk();
  t.note(0, '메모A'); ok(t.msg() === '1줄 바뀜' && !t.sv.disabled, '한 줄 고치면 「1줄 바뀜」 · 단추 켜짐');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1 && t.B.calls[0].list.length === 1 && t.B.calls[0].list[0].key === 'k0' && t.B.calls[0].list[0].note === '메모A', '고친 줄을 보냄');
  ok(t.sv.disabled === true, '보내는 동안 [바뀐 분류 저장]이 잠김');
  t.cat(1, '운영비');
  ok(t.sv.disabled === true && t.msg() === '2줄 바뀜', '저장 중에 다른 줄을 고쳐도 단추는 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, n: 1 }); await F.tick(20);
  ok(t.B.loads === 1 && /^1줄 분류를 저장했습니다\./.test(t.B.toasts.join()) && /저장하는 사이 고친 1줄은 아직 저장 전/.test(t.B.toasts.join()), '답이 오면 목록을 새로 받고 「아직 저장 전」 안내 (지금 「' + t.B.toasts.join() + '」)');
  t.B.S.rows = rows('메모A'); t.draw(); /* 새로 받은 목록 */
  ok(t.B.S.rows[1].cat === '운영비' && t.msg() === '1줄 바뀜' && t.sv.disabled === false, '새 목록 위에 그 사이 고친 줄이 그대로 · 「1줄 바뀜」 · 단추 켜짐 (지금 분류 ' + t.B.S.rows[1].cat + ' · 「' + t.msg() + '」)');
  ok(t.B.S.rows[0].note === '메모A' && Object.keys(t.B.S.dirty).join() === 'k1', '저장된 줄은 바뀐 것으로 남지 않음');
  t.press(); await F.tick(5);
  { const c = t.B.calls[1]; ok(!!c && c.list.length === 1 && c.list[0].key === 'k1' && c.list[0].cat === '운영비', '다시 누르면 남은 줄만 보냄'); }
  if (t.B.calls[1]) { t.B.calls[1].res({ ok: true, n: 1 }); await F.tick(20); t.B.S.rows = rows('메모A'); t.B.S.rows[1].cat = '운영비'; t.draw(); ok(t.msg() === '' && t.sv.disabled === true, '모두 저장되면 바뀐 줄 없음'); }
  /* 보낸 줄을 그 사이 다시 고침 */
  t = mk();
  t.note(0, '메모A'); t.press(); await F.tick(5); t.note(0, '메모AB');
  t.B.calls[0].res({ ok: true, n: 1 }); await F.tick(20); t.B.S.rows = rows('메모A'); t.draw();
  ok(t.B.S.rows[0].note === '메모AB' && t.msg() === '1줄 바뀜', '보낸 줄을 그 사이 다시 고쳤으면 나중 글이 남음 (지금 ' + t.B.S.rows[0].note + ')');
  /* 그 사이 안 고침 · 거절 · 끊김 */
  t = mk();
  t.note(0, '메모A'); t.press(); await F.tick(5);
  t.B.calls[0].res({ ok: true, n: 1 }); await F.tick(20);
  ok(t.B.loads === 1 && t.B.toasts.join() === '1줄 분류를 저장했습니다.', '그 사이 안 고쳤으면 예전 그대로');
  t.B.S.rows = rows('메모A'); t.draw(); ok(t.msg() === '' && t.sv.disabled === true, '새 목록에는 바뀐 줄 없음');
  t.note(1, '메모B'); ok(!t.sv.disabled, '저장이 끝난 뒤에는 고치면 단추가 켜짐');
  t = mk();
  t.note(0, '메모A'); t.press(); await F.tick(5); t.note(1, '메모B');
  t.B.calls[0].res({ ok: false, msg: '마감된 달' }); await F.tick(20);
  ok(t.B.loads === 0 && t.msg() === '2줄 바뀜' && t.sv.disabled === false && t.B.toasts.join() === '마감된 달', '거절이면 모두 남고 단추가 다시 눌림');
  t = mk();
  t.note(0, '메모A'); t.press(); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.msg() === '1줄 바뀜' && t.sv.disabled === false, '끊기면 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '끊긴 뒤 다시 누르면 보냄');
  /* 답을 기다리는 사이 다른 탭으로 */
  t = mk();
  t.note(0, '메모A'); t.press(); await F.tick(5); t.B.STX.paneSeq++;
  t.B.calls[0].res({ ok: true, n: 1 }); await F.tick(20);
  ok(t.B.loads === 0, '그 사이 다른 탭으로 갔으면 그 탭 화면을 통장 내역으로 덮어 그리지 않음 (지금 다시 받기 ' + t.B.loads + '번)');
  ok(/1줄 분류를 저장했습니다\./.test(t.B.toasts.join()), '저장했다는 안내는 나옴');
  ok.end();
})();
