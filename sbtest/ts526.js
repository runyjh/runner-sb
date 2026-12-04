// S526: 올인원 정산관리 › 설정 › 명의자 사업자 정보(기사별 정산 방식 · 산재·고용 제외) — [저장]을 누르고 답을 기다리는 사이 다른 칸을 고치면 단추가 다시 켜지고(두 번 보냄), 답이 오면 고친 것을 모두 비워 그 사이 고친 칸이 「N명 저장했습니다」와 함께 말없이 사라지던 것 (S524 · S525 와 같은 모양).
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('\n  const SD_COLS = '), z = ad.indexOf('\n  // ── 쿠팡 정산 엑셀 읽기', a + 1);
ok(a > 0 && z > a, '코드 조각: 기사별 정산 설정');
const frag = ad.slice(a, z);
const drv = (id, insEx, mode) => ({ id, name: '기사' + id, loginId: id + '@df', status: '승인', type: '고정', stlMode: mode || '', insEx: insEx || '' });
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], calls: [], toasts: [], esc: (x) => String(x == null ? '' : x), toast: (t) => B.toasts.push(t),
    STX: { drv: { ok: true, drivers: [drv('A'), drv('B'), drv('C')], modes: ['', '건당'] }, drvDirty: {}, paneSeq: 1, sum: 1 } };
  B.api = (fn, changes) => new Promise((res, rej) => { B.calls.push({ fn, changes: JSON.parse(JSON.stringify(changes)), res, rej }); });
  F.run(frag, B);
  const tb = D.$('#sdTable')._ls, sv = D.$('#sdSave2');
  const set = (id, k, v) => { const el = { type: k === 'insEx' ? 'checkbox' : 'select-one', checked: v === 'Y', value: v, dataset: { sd: id, k }, classList: { toggle: () => {} } }; tb.change({ target: { closest: () => el } }); };
  const press = () => sv._ls.click({ target: sv });
  return { B, set, press, sv, msg: () => D.$('#sdDirty').textContent, dirty: () => JSON.stringify(B.STX.drvDirty) };
};
(async () => {
  let t = mk();
  t.set('A', 'insEx', 'Y'); ok(t.msg() === '1명 바뀜' && !t.sv.disabled, '한 칸 고치면 「1명 바뀜」 · 단추 켜짐');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1 && t.B.calls[0].changes.length === 1 && t.B.calls[0].changes[0].id === 'A' && t.B.calls[0].changes[0].f.insEx === 'Y', '고친 기사를 보냄');
  t.set('B', 'stlMode', '건당');
  ok(t.sv.disabled === true, '저장 중에 다른 칸을 고쳐도 [저장]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, saved: 1, drivers: [drv('A', 'Y'), drv('B'), drv('C')], modes: ['', '건당'] }); await F.tick(20);
  ok(t.msg() === '1명 바뀜' && t.dirty() === '{"B":{"stlMode":"건당"}}', '답이 온 뒤 그 사이 고친 기사는 남음 (지금 「' + t.msg() + '」 ' + t.dirty() + ')');
  ok(t.sv.disabled === false && /1명 저장했습니다\./.test(t.B.toasts.join()) && /아직 저장 전/.test(t.B.toasts.join()), '단추가 다시 켜지고 「아직 저장 전」 안내');
  t.press(); await F.tick(5);
  { const c = t.B.calls[1]; ok(!!c && c.changes.length === 1 && c.changes[0].id === 'B' && c.changes[0].f.stlMode === '건당', '다시 누르면 남은 기사만 보냄'); }
  /* 같은 기사의 다른 칸 */
  t = mk();
  t.set('A', 'insEx', 'Y'); t.press(); await F.tick(5); t.set('A', 'stlMode', '건당');
  t.B.calls[0].res({ ok: true, saved: 1, drivers: [drv('A', 'Y'), drv('B'), drv('C')], modes: ['', '건당'] }); await F.tick(20);
  ok(t.dirty() === '{"A":{"stlMode":"건당"}}' && t.msg() === '1명 바뀜', '같은 기사의 다른 칸을 그 사이 고치면 그 칸만 남음 (지금 ' + t.dirty() + ')');
  /* 보낸 칸을 그 사이 되돌림 */
  t = mk();
  t.set('A', 'insEx', 'Y'); t.press(); await F.tick(5); t.set('A', 'insEx', '');
  t.B.calls[0].res({ ok: true, saved: 1, drivers: [drv('A', 'Y'), drv('B'), drv('C')], modes: ['', '건당'] }); await F.tick(20);
  ok(t.dirty() === '{"A":{"insEx":""}}' && !t.sv.disabled, '보낸 칸을 그 사이 되돌렸으면 「되돌림」이 저장 전으로 남음 (지금 ' + t.dirty() + ')');
  /* 그 사이 안 고침 · 거절 · 끊김 · 다른 탭으로 감 */
  t = mk();
  t.set('A', 'insEx', 'Y'); t.set('B', 'insEx', 'Y'); t.press(); await F.tick(5);
  t.B.calls[0].res({ ok: true, saved: 2, drivers: [drv('A', 'Y'), drv('B', 'Y'), drv('C')], modes: ['', '건당'] }); await F.tick(20);
  ok(t.msg() === '' && t.sv.disabled === true && t.B.toasts.join() === '2명 저장했습니다.' && t.dirty() === '{}', '그 사이 안 고쳤으면 예전 그대로');
  t.set('C', 'insEx', 'Y'); ok(!t.sv.disabled, '저장이 끝난 뒤에는 고치면 단추가 켜짐');
  t = mk();
  t.set('A', 'insEx', 'Y'); t.press(); await F.tick(5); t.set('B', 'insEx', 'Y');
  t.B.calls[0].res({ ok: false, msg: '마감된 달' }); await F.tick(20);
  ok(t.msg() === '2명 바뀜' && t.sv.disabled === false && t.B.toasts.join() === '마감된 달', '거절이면 모두 남고 단추가 다시 눌림');
  t = mk();
  t.set('A', 'insEx', 'Y'); t.press(); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.msg() === '1명 바뀜' && t.sv.disabled === false, '끊기면 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '끊긴 뒤 다시 누르면 보냄');
  t = mk();
  t.set('A', 'insEx', 'Y'); t.press(); await F.tick(5); t.set('A', 'insEx', ''); t.B.STX.paneSeq++; t.B.STX.drvDirty = {};
  t.B.calls[0].res({ ok: true, saved: 1, drivers: [drv('A', 'Y'), drv('B'), drv('C')], modes: ['', '건당'] }); await F.tick(20);
  ok(t.dirty() === '{}', '그 사이 다른 탭으로 갔으면(버리기로 함) 아무것도 남기지 않음');
  ok.end();
})();
