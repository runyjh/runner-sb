// (S923) 올인원 기사 정보 「임시 비밀번호 지정」: 답이 올 때 ① 그 사이 다른 기사를 열었으면 그 창을 앞 기사로 덮지 않고 ② 저장 전 고친 칸이 있으면 그대로 둠 (예전: 늘 창을 새로 그림)
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const L = F.read(root, 'Admin.html').split('\n');
const ok = F.report();
const i = L.findIndex((l) => l.indexOf("$('#pwForm').addEventListener('submit', (e) => {") >= 0);
let j = i; while (j < i + 20 && L[j] !== '  });') j++;
ok(i > 0 && L[j] === '  });', '코드 조각: 임시 비밀번호 양식');
const frag = L.slice(i, j + 1).join('\n');
const mk = (dirty) => {
  const els = {}, B = { calls: [], drawn: [], kept: [], list: [], toasts: [], cur: { id: 'd1', name: '기사0' }, dirty: dirty || {}, Object };
  B.$ = (s) => els[s] || (els[s] = { value: s === '#pwNew' ? 'abcd1234' : '', disabled: false, classList: { add() {}, remove() {} }, addEventListener(ev, fn) { els[s]['on' + ev] = fn; } });
  B.api = (fn, id, pw) => new Promise((res) => { B.calls.push({ fn, id, res }); });
  B.toast = (m) => B.toasts.push(m); B.renderDetail = (d) => { B.drawn.push(d.id); B.dirty = {}; }; B.dKeep = (d, late) => B.kept.push([d.id, Object.keys(late).join()]); B.patchList = (d) => B.list.push(d.id);
  F.run(frag, B); B.submit = () => els['#pwForm'].onsubmit({ preventDefault() {} }); return B;
};
(async () => {
  let B = mk(); B.submit(); await F.tick(5);
  ok(B.calls.length === 1 && B.calls[0].fn === 'adm_setTempPassword' && B.calls[0].id === 'd1', '연 기사에게 임시 비밀번호를 지정');
  B.calls[0].res({ ok: true, driver: { id: 'd1' } }); await F.tick(10);
  ok(B.drawn.join() === 'd1' && B.list.join() === 'd1' && !B.kept.length, '고친 칸이 없으면 예전처럼 창을 새로 그림');
  B = mk(); B.submit(); await F.tick(5); B.cur = { id: 'd2', name: '기사1' };
  B.calls[0].res({ ok: true, driver: { id: 'd1' } }); await F.tick(10);
  ok(!B.drawn.length && !B.kept.length, '그 사이 다른 기사를 열었으면 그 창을 앞 기사로 덮지 않음 (그린 것: ' + (B.drawn.join() || '없음') + ')');
  ok(B.list.join() === 'd1' && B.toasts.length === 1, '목록 줄 · 안내는 그대로');
  B = mk({ phone: '010-0000-0000' }); B.submit(); await F.tick(5);
  B.calls[0].res({ ok: true, driver: { id: 'd1' } }); await F.tick(10);
  ok(!B.drawn.length && B.kept.length === 1 && B.kept[0].join('|') === 'd1|phone', '저장 전 고친 칸이 있으면 창을 새로 그리지 않고 고친 칸을 남김');
  B = mk(); B.submit(); await F.tick(5); B.cur = null;
  B.calls[0].res({ ok: true, driver: { id: 'd1' } }); await F.tick(10);
  ok(!B.drawn.length && B.list.join() === 'd1', '창을 닫은 뒤 온 답: 오류 없이 목록만 고침');
  ok.end();
})();
