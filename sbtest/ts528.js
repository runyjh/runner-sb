// S528: 올인원 기사 정보 창 [저장] — 답을 기다리는 사이 다른 칸을 고치면 단추가 다시 켜지고(두 번째는 「다른 곳에서 먼저 수정되었습니다」), 답이 오면 창을 새로 그려 그 사이 고친 것이 「저장했습니다」와 함께 말없이 사라지던 것 · 그 사이 다른 기사를 열었으면 그 창을 방금 저장한 기사로 덮어 그리던 것 · 새 기사 [등록]이 두 번 보내질 수 있던 것 (S524~S527 과 같은 모양)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf('\n  // 입력 변경 추적\n  function setDirty'), z = ad.indexOf('\n  /**\n   * (S158) 퇴사 → 재직(번복)', a + 1);
ok(a > 0 && z > a, '코드 조각: 기사 정보 창 저장');
const frag = ad.slice(a, z) + '\n; scope.setDirty = setDirty; scope.dLate = dLate;';
const drv = (id, o) => Object.assign({ id, name: '기사' + id, status: '승인', rev: 'r1', carName: '', carYear: '', memo: '', rrn: '900101-1******', workStatus: '', has: { rrn: true } }, o || {});
const mk = (start) => {
  const D = F.dom(), fields = {}, sens = {};
  const el = (attr, k, v) => { const cls = new Set(); return { dataset: { [attr]: k }, value: v, readOnly: attr === 's', _cls: cls, classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); }, add: (c) => cls.add(c), remove: (c) => cls.delete(c) }, dispatchEvent() {} }; };
  const B = { calls: [], toasts: [], drawn: [], patched: [], lists: 0, dSaving: false, dirty: {}, cur: start || drv('A'),
    esc: (x) => String(x == null ? '' : x), toast: (t) => B.toasts.push(t), confirm: () => true,
    $: (sel) => { let m = /^\[data-s="(\w+)"\]$/.exec(sel); if (m) return sens[m[1]] || null; m = /^\[data-k="(\w+)"\]$/.exec(sel); if (m) return fields[m[1]] || null; return D.$(sel); },
    $$: (sel) => (sel === '[data-k], [data-s]' ? Object.values(fields).concat(Object.values(sens)) : []),
    patchList: (d) => B.patched.push(d.id), loadList: () => { B.lists++; return Promise.resolve(); }, rejoinAsk: () => {}, openCreate: () => {},
    renderDetail: (d) => { B.drawn.push(d.id); B.cur = d; B.setDirty({}); } };
  B.api = (fn, x, y, rev) => new Promise((res, rej) => { B.calls.push({ fn, id: x, f: JSON.parse(JSON.stringify(fn === 'adm_createDriver' ? x : y)), rev, res, rej }); });
  ['carName', 'carYear', 'memo', 'name'].forEach((k) => { fields[k] = el('k', k, B.cur[k] || ''); });
  sens.rrn = el('s', 'rrn', B.cur.rrn || '');
  F.run(frag, B);
  const body = D.$('#dBody')._ls, sv = D.$('#dSave');
  const set = (k, v) => { const e = fields[k] || sens[k]; if (e.dataset.s) e.readOnly = false; e.value = v; body.input({ target: e }); };
  const press = () => sv._ls.click({ target: sv });
  return { B, set, press, sv, fields, sens, dirty: () => JSON.stringify(B.dirty), msg: () => D.$('#dMsg').textContent };
};
(async () => {
  let t = mk();
  t.set('carName', '포터2'); ok(!t.sv.disabled && t.dirty() === '{"carName":"포터2"}', '한 칸 고치면 단추 켜짐');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_updateDriver' && JSON.stringify(t.B.calls[0].f) === '{"carName":"포터2"}' && t.B.calls[0].rev === 'r1', '고친 칸을 보냄');
  t.set('carYear', '2021');
  ok(t.sv.disabled === true, '저장 중에 다른 칸을 고쳐도 [저장]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, driver: drv('A', { carName: '포터2', rev: 'r2' }) }); await F.tick(20);
  ok(t.dirty() === '{"carYear":"2021"}' && /1개 항목이 바뀌었습니다/.test(t.msg()), '답이 온 뒤 그 사이 고친 칸은 남음 (지금 ' + t.dirty() + ' 「' + t.msg() + '」)');
  ok(t.B.drawn.length === 0 && t.fields.carYear.value === '2021' && t.fields.carYear._cls.has('dirty') && !t.fields.carName._cls.has('dirty'), '창을 새로 그리지 않고 저장된 칸의 주황색만 지움');
  ok(t.sv.disabled === false && /저장했습니다\./.test(t.B.toasts.join()) && /저장하는 사이 고친 1개 항목은 아직 저장 전/.test(t.B.toasts.join()), '단추가 다시 켜지고 「아직 저장 전」 안내');
  ok(t.B.patched.join() === 'A' && t.B.cur.rev === 'r2', '목록 줄 · 새 판 번호는 저장된 값으로');
  t.press(); await F.tick(5);
  { const c = t.B.calls[1]; ok(!!c && JSON.stringify(c.f) === '{"carYear":"2021"}' && c.rev === 'r2', '다시 누르면 남은 칸만 새 판 번호로 보냄 (「먼저 수정되었습니다」가 안 뜸)'); }
  t.B.calls[1] && t.B.calls[1].res({ ok: true, driver: drv('A', { carName: '포터2', carYear: '2021', rev: 'r3' }) }); await F.tick(20);
  ok(t.B.drawn.join() === 'A' && t.dirty() === '{}' && t.sv.disabled === true, '그 사이 안 고쳤으면 예전처럼 창을 새로 그림');
  /* 보낸 칸을 그 사이 다른 값으로 · 되돌림 */
  t = mk();
  t.set('carName', '포터2'); t.press(); await F.tick(5); t.set('carName', '봉고3');
  t.B.calls[0].res({ ok: true, driver: drv('A', { carName: '포터2', rev: 'r2' }) }); await F.tick(20);
  ok(t.dirty() === '{"carName":"봉고3"}' && t.fields.carName._cls.has('dirty'), '보낸 칸을 그 사이 다른 값으로 바꿨으면 그 값이 남음 (지금 ' + t.dirty() + ')');
  t = mk(drv('A', { carName: '라보' }));
  t.set('carName', '포터2'); t.press(); await F.tick(5); t.set('carName', '라보');
  t.B.calls[0].res({ ok: true, driver: drv('A', { carName: '포터2', rev: 'r2' }) }); await F.tick(20);
  ok(t.dirty() === '{"carName":"라보"}' && !t.sv.disabled, '보낸 칸을 그 사이 되돌렸으면 「되돌림」이 저장 전으로 남음 (지금 ' + t.dirty() + ')');
  /* 가려서 보이는 칸 */
  t = mk();
  t.set('rrn', '9001011234567'); t.press(); await F.tick(5); t.set('memo', '메모');
  t.B.calls[0].res({ ok: true, driver: drv('A', { rrn: '900101-1******', rev: 'r2' }) }); await F.tick(20);
  ok(t.dirty() === '{"memo":"메모"}' && t.sens.rrn.value === '900101-1******' && t.sens.rrn.readOnly === true && !t.sens.rrn._cls.has('dirty'), '저장된 주민번호 칸은 다시 가려지고 읽기 전용 (지금 ' + t.sens.rrn.value + ')');
  t = mk();
  t.set('rrn', '9001011234567'); t.set('memo', 'x'); t.press(); await F.tick(5); t.set('rrn', ''); t.set('memo', 'y');
  t.B.calls[0].res({ ok: true, driver: drv('A', { memo: 'x', rev: 'r2' }) }); await F.tick(20);
  ok(t.dirty() === '{"memo":"y"}', '가린 칸을 그 사이 비워도 가린 글자를 새 값으로 삼지 않음 (지금 ' + t.dirty() + ')');
  /* 거절 · 끊김 */
  t = mk();
  t.set('carName', '포터2'); t.press(); await F.tick(5); t.set('carYear', '2021');
  t.B.calls[0].res({ ok: false, msg: '먼저 수정되었습니다' }); await F.tick(20);
  ok(t.dirty() === '{"carName":"포터2","carYear":"2021"}' && t.sv.disabled === false && t.B.toasts.join() === '먼저 수정되었습니다' && !t.B.drawn.length, '거절이면 모두 남고 단추가 다시 눌림');
  t = mk();
  t.set('carName', '포터2'); t.press(); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.dirty() === '{"carName":"포터2"}' && t.sv.disabled === false, '끊기면 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '끊긴 뒤 다시 누르면 보냄');
  /* 그 사이 다른 기사를 엶 · 창을 닫음 */
  t = mk();
  t.set('carName', '포터2'); t.press(); await F.tick(5);
  { const other = drv('B'); t.B.cur = other; t.B.setDirty({});
    t.B.calls[0].res({ ok: true, driver: drv('A', { carName: '포터2', rev: 'r2' }) }); await F.tick(20);
    ok(t.B.cur === other && !t.B.drawn.length && t.B.patched.join() === 'A' && t.B.toasts.join() === '저장했습니다.', '그 사이 다른 기사를 열었으면 그 창을 덮어 그리지 않음 (그린 것 ' + t.B.drawn.join() + ')'); }
  t = mk();
  t.set('carName', '포터2'); t.press(); await F.tick(5);
  t.B.cur = null; t.B.setDirty({});
  t.B.calls[0].res({ ok: true, driver: drv('A', { carName: '포터2', rev: 'r2' }) }); await F.tick(20);
  ok(t.B.cur === null && !t.B.drawn.length && t.B.patched.join() === 'A', '그 사이 창을 닫았으면 닫힌 창에 그리지 않음');
  /* 새 기사 등록 */
  t = mk({ isNew: true, id: '' });
  t.set('name', '새기사'); t.B.dirty.driverType = '고정'; t.press(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_createDriver', '등록을 보냄');
  t.set('carName', '포터2'); ok(t.sv.disabled === true, '등록 중에 칸을 고쳐도 [등록]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '등록 중에 다시 눌러도 두 번 등록하지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, driver: drv('N', { name: '새기사' }) }); await F.tick(20);
  ok(/등록했습니다/.test(t.B.toasts.join()) && /등록하는 사이 고친 칸은 들어가지 않았습니다/.test(t.B.toasts.join()) && t.B.drawn.join() === 'N', '등록 뒤 그 사이 고친 칸은 안 들어갔다고 알림');
  /* 계산 도우미 */
  { const L = t.B.dLate, s = (o) => JSON.stringify(o || null), no = () => false;
    ok(typeof L === 'function' && L.length === 5 && s(L({ a: '1' }, { a: '1' }, { a: '' }, { a: '1' }, no)) === '{}', '도우미: 보낸 그대로면 남기지 않음');
    ok(typeof L === 'function' && s(L({ ws: '퇴사' }, { ws: '퇴사', t: '관리자' }, { ws: '', t: '' }, { ws: '퇴사', t: '' }, no)) === '{"t":"관리자"}', '도우미: 단추로 고른 값(직급)도 남김');
    ok(typeof L === 'function' && s(L({ ws: '퇴사' }, {}, { ws: undefined }, { ws: '퇴사' }, no)) === '{"ws":""}', '도우미: 보낸 단추를 되돌렸으면 저장 전 값으로'); }
  ok.end();
})();
