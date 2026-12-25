// S587: 올인원 세금계산서 창 — 저장 · 삭제 답을 기다리는 사이 창을 닫고 다른 계산서를 열어 고치면, 늦게 온 답이 그 창을 닫고
//   「고친 내용 있음」 표시를 지워(닫을 때 묻지 않음) 고치던 내용이 말없이 사라지던 것 · 삭제 답은 지금 창의 계산서를 「고른 것」에서 뺌
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const sv = F.fnSrc(ad, "$('#tiSave').addEventListener('click', () => {"), del = F.fnSrc(ad, "$('#tiDel').addEventListener('click', () => {");
ok(!!sv && !!del, '코드 조각: 계산서 저장 · 삭제');
const mk = () => {
  const D = F.dom();
  const B = { $: D.$, TX: { cur: { id: 'T1', items: [{ name: '운송료', price: 1000 }] }, dirty: true, sel: new Set(['T1', 'T2']) }, toasts: [], loads: 0, calls: [], modBack: [],
    toast: (t) => B.toasts.push(t), loadTax: () => { B.loads++; }, confirm: () => true };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  F.run(sv + ');\n' + del + ');', B);
  const hid = () => D.$('#tiModal')._cls.has('hidden');
  return { B, hid, save: () => D.$('#tiSave')._ls.click({}), del: () => D.$('#tiDel')._ls.click({}), other: () => { B.TX.cur = { id: 'T2', items: [] }; B.TX.dirty = true; } };
};
(async () => {
  let t = mk();
  t.save(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_tiSave' && t.B.calls[0].a.id === 'T1', '저장: 연 계산서로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.hid() && t.B.TX.dirty === false && t.B.loads === 1, '저장: 보통 때는 창을 닫고 표시를 지움');
  t = mk();
  t.save(); await F.tick(5); t.other(); t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(!t.hid(), '저장: 그 사이 다른 계산서를 열었으면 그 창을 닫지 않음');
  ok(t.B.TX.dirty === true, '저장: 지금 창의 「고친 내용 있음」 표시는 그대로');
  ok(/저장했습니다/.test(t.B.toasts.join()) && t.B.loads === 1, '저장: 안내 · 목록 새로 받기는 그대로');
  t = mk();
  t.del(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_tiBulk' && t.B.calls[0].a.join() === 'T1', '삭제: 연 계산서로 보냄');
  t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(t.hid() && !t.B.TX.sel.has('T1') && t.B.TX.sel.has('T2'), '삭제: 보통 때는 창을 닫고 그 계산서를 고른 것에서 뺌');
  t = mk();
  t.del(); await F.tick(5); t.other(); t.B.calls[0].res({ ok: true }); await F.tick(10);
  ok(!t.hid(), '삭제: 그 사이 다른 계산서를 열었으면 그 창을 닫지 않음');
  ok(!t.B.TX.sel.has('T1') && t.B.TX.sel.has('T2'), '삭제: 고른 것에서 빼는 것은 지운 계산서 — ' + [...t.B.TX.sel].join());
  ok.end();
})();
