// S529: 올인원 배번호 신청 창 [저장] — 답을 기다리는 사이 다른 칸을 고치면 단추가 다시 켜져 두 번 보내지고, 답이 오면 창을 새로 그려 그 사이 고친 것이 「저장했습니다」와 함께 말없이 사라지던 것 · 그 사이 다른 신청을 열었으면 그 창을 방금 저장한 신청으로 덮어 그리던 것 (S528 과 같은 모양)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const a = ad.indexOf("\n  // 입력 변경\n  $('#bBody').addEventListener('input'"), z = ad.indexOf('\n  // 진행 버튼', a + 1);
ok(a > 0 && z > a, '코드 조각: 배번호 신청 창 저장');
const frag = F.fnSrc(ad, 'function setBDirty') + '\n' + ad.slice(a, z) + '\n; scope.setBDirty = setBDirty;';
const app = (id, o) => Object.assign({ id, status: '작성', memo: '', carNo: '', fuel: '경유', optConsent: true }, o || {});
const mk = () => {
  const D = F.dom(), els = [];
  const B = { calls: [], toasts: [], drawn: [], patched: [], bSaving: false, bdirty: {}, bcur: { ok: true, app: app('P1') },
    esc: (x) => String(x == null ? '' : x), toast: (t) => B.toasts.push(t), $: D.$, $$: (sel) => (sel === '[data-b]' ? els : /^input\[name="b-fuel"\]$/.test(sel) ? els.filter((e) => e.type === 'radio') : []),
    patchBib: (x) => B.patched.push(x.id), renderBib: (r) => { B.drawn.push(r.app.id); B.bcur = r; B.setBDirty({}); } };
  B.api = (fn, f) => new Promise((res, rej) => { B.calls.push({ fn, f: JSON.parse(JSON.stringify(f)), res, rej }); });
  F.run(frag, B);
  const body = D.$('#bBody')._ls, sv = D.$('#bSave');
  const el = (k, type, v, checked) => { const cls = new Set(), pc = new Set(); const e = { dataset: { b: k }, type, value: v, checked: !!checked, _cls: cls, _pc: pc,
    classList: { toggle: (c, on) => { if (on) cls.add(c); else cls.delete(c); } }, parentNode: { classList: { toggle: (c, on) => { if (on) pc.add(c); else pc.delete(c); } } },
    closest: () => ({ insertAdjacentHTML() {} }), dispatchEvent() { body.input({ target: e }); } }; els.push(e); return e; };
  const E = { memo: el('memo', 'textarea', ''), carNo: el('carNo', 'text', ''), opt: el('optConsent', 'checkbox', '', true), f1: el('fuel', 'radio', '경유', true), f2: el('fuel', 'radio', '전기', false) };
  const set = (k, v) => { const e = E[k]; if (e.type === 'checkbox') e.checked = v; else if (e.type === 'radio') { E.f1.checked = e === E.f1; E.f2.checked = e === E.f2; } else e.value = v; body.input({ target: e }); };
  return { B, E, set, press: () => sv._ls.click({ target: sv }), sv, dirty: () => JSON.stringify(B.bdirty), msg: () => D.$('#bMsg').textContent };
};
(async () => {
  let t = mk();
  t.set('memo', '메모1'); ok(!t.sv.disabled && t.dirty() === '{"memo":"메모1"}', '한 칸 고치면 단추 켜짐');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_bibSave' && t.B.calls[0].f.id === 'P1' && t.B.calls[0].f.memo === '메모1', '고친 칸을 보냄');
  t.set('carNo', '12가3456');
  ok(t.sv.disabled === true, '저장 중에 다른 칸을 고쳐도 [저장]은 잠겨 있음');
  t.press(); await F.tick(5); ok(t.B.calls.length === 1, '저장 중에 다시 눌러도 두 번 보내지 않음 (지금 ' + t.B.calls.length + '번)');
  t.B.calls[0].res({ ok: true, app: app('P1', { memo: '메모1' }) }); await F.tick(20);
  ok(t.dirty() === '{"carNo":"12가3456"}' && /^1개 항목이 바뀌었습니다/.test(t.msg()), '답이 온 뒤 그 사이 고친 칸은 남음 (지금 ' + t.dirty() + ')');
  ok(!t.B.drawn.length && t.E.carNo._cls.has('dirty') && !t.E.memo._cls.has('dirty') && t.B.patched.join() === 'P1', '창을 새로 그리지 않고 저장된 칸의 주황색만 지움 · 목록 줄은 새 값');
  ok(t.sv.disabled === false && /저장했습니다\. 저장하는 사이 고친 1개 항목은 아직 저장 전/.test(t.B.toasts.join()), '단추가 다시 켜지고 「아직 저장 전」 안내');
  t.press(); await F.tick(5);
  { const c = t.B.calls[1]; ok(!!c && c.f.carNo === '12가3456' && !('memo' in c.f), '다시 누르면 남은 칸만 보냄'); }
  t.B.calls[1] && t.B.calls[1].res({ ok: true, app: app('P1', { memo: '메모1', carNo: '12가3456' }) }); await F.tick(20);
  ok(t.B.drawn.join() === 'P1' && t.dirty() === '{}' && t.sv.disabled === true && t.B.toasts[t.B.toasts.length - 1] === '저장했습니다.', '그 사이 안 고쳤으면 예전처럼 창을 새로 그림');
  /* 체크 · 고르기 칸 · 되돌림 */
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5); t.set('opt', false); t.set('f2');
  t.B.calls[0].res({ ok: true, app: app('P1', { memo: 'x' }) }); await F.tick(20);
  ok(t.dirty() === '{"optConsent":false,"fuel":"전기"}' && t.E.f2._pc.has('dirty') && !t.E.f1._pc.has('dirty'), '그 사이 바꾼 체크 · 고르기 칸도 남음 (지금 ' + t.dirty() + ')');
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5); t.set('memo', '');
  t.B.calls[0].res({ ok: true, app: app('P1', { memo: 'x' }) }); await F.tick(20);
  ok(t.dirty() === '{"memo":""}' && !t.sv.disabled, '보낸 칸을 그 사이 되돌렸으면 「되돌림」이 저장 전으로 남음 (지금 ' + t.dirty() + ')');
  /* 거절 · 끊김 · 그 사이 다른 신청을 엶 · 닫음 */
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5); t.set('carNo', '1');
  t.B.calls[0].res({ ok: false, msg: '허가된 신청' }); await F.tick(20);
  ok(t.dirty() === '{"memo":"x","carNo":"1"}' && !t.sv.disabled && t.B.toasts.join() === '허가된 신청', '거절이면 모두 남고 단추가 다시 눌림');
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5);
  t.B.calls[0].rej(new Error('끊김')); await F.tick(20);
  ok(t.dirty() === '{"memo":"x"}' && !t.sv.disabled, '끊기면 남고 단추가 다시 눌림');
  t.press(); await F.tick(5); ok(t.B.calls.length === 2, '끊긴 뒤 다시 누르면 보냄');
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5);
  { const other = { ok: true, app: app('P2') }; t.B.bcur = other; t.B.setBDirty({});
    t.B.calls[0].res({ ok: true, app: app('P1', { memo: 'x' }) }); await F.tick(20);
    ok(t.B.bcur === other && !t.B.drawn.length && t.B.patched.join() === 'P1', '그 사이 다른 신청을 열었으면 그 창을 덮어 그리지 않음 (그린 것 ' + t.B.drawn.join() + ')'); }
  t = mk();
  t.set('memo', 'x'); t.press(); await F.tick(5);
  t.B.bcur = null; t.B.setBDirty({});
  t.B.calls[0].res({ ok: true, app: app('P1', { memo: 'x' }) }); await F.tick(20);
  ok(t.B.bcur === null && !t.B.drawn.length && t.B.patched.join() === 'P1', '그 사이 창을 닫았으면 닫힌 창에 그리지 않음');
  ok.end();
})();
