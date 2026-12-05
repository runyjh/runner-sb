// S592: 올인원 기사스케줄 「품앗이 일감 넣기」 창 — [등록] 답을 기다리는 사이 창을 닫고 다시 열어 다른 일감을 적으면, 늦게 온 답이 그 창을 닫고
//   안내도 지금 창에서 고른 방식(바로 확정 / 제안 / 모집)으로 나오던 것 → 창을 연 번호가 같을 때만 닫음 · 안내는 누를 때 고른 방식
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const go = F.fnSrc(ad, "$('#pmcGo').addEventListener('click', () => {");
ok(!!go, '코드 조각: 일감 등록');
ok(/\n\s+PMC\.seq = \(PMC\.seq \|\| 0\) \+ 1;[^\n]*\n\s+\$\('#pmcModal'\)\.classList\.remove\('hidden'\);/.test(ad), '창을 열 때마다 번호를 올림');
const mk = (mode) => {
  const D = F.dom();
  const B = { $: D.$, $$: () => [], PMC: { meta: { extOn: false, payDef: '러너 정산서' }, mode, seq: 3 }, SD: { start: '2026-12-07' }, toasts: [], calls: [], went: 0,
    toast: (t) => B.toasts.push(t), confirm: () => true, localStorage: { setItem() {} }, schedGo: () => { B.went++; } };
  B.api = (fn, a) => new Promise((res, rej) => { B.calls.push({ fn, a, res, rej }); });
  D.$('#pmcKind .on').dataset = { k: '주간' };
  D.$('#pmcPoster').value = 'D1'; D.$('#pmcTo').value = 'D2'; D.$('#pmcDate').value = '2026-12-08'; D.$('#pmcCamp').value = 'C1'; D.$('#pmcRoute').value = '200AB'; D.$('#pmcPrice').value = '1200';
  F.run(go + ');', B);
  const hid = () => D.$('#pmcModal')._cls.has('hidden');
  return { B, D, hid, click: () => D.$('#pmcGo')._ls.click({}) };
};
(async () => {
  let t = mk('confirm');
  t.click(); await F.tick(5);
  ok(t.B.calls.length === 1 && t.B.calls[0].fn === 'adm_pmCreate' && t.B.calls[0].a.posterId === 'D1' && t.B.calls[0].a.mode === 'confirm' && t.D.$('#pmcGo').disabled === true, '등록: 적은 대로 보냄 · 단추 잠금');
  t.B.calls[0].res({ ok: true, id: 'J1' }); await F.tick(10);
  ok(t.hid() && /등록하고 배차 확정했습니다/.test(t.B.toasts.join()) && t.B.went === 1 && t.D.$('#pmcGo').disabled === false, '보통 때: 창을 닫고 안내 · 표를 새로 받음');
  t = mk('confirm');
  t.click(); await F.tick(5); t.B.PMC.seq++; t.B.PMC.mode = 'open'; /* 닫고 다시 열어 「모집」으로 적는 중 */
  t.B.calls[0].res({ ok: true, id: 'J1' }); await F.tick(10);
  ok(!t.hid(), '그 사이 창을 다시 열어 적는 중이면 그 창을 닫지 않음');
  ok(/등록하고 배차 확정했습니다/.test(t.B.toasts.join()) && !/기사님들이/.test(t.B.toasts.join()), '안내는 누를 때 고른 방식으로');
  ok(t.B.went === 1 && t.D.$('#pmcGo').disabled === false, '표는 새로 받고 단추는 풀림');
  t = mk('offer');
  t.click(); await F.tick(5); t.B.PMC.mode = 'confirm';
  t.B.calls[0].res({ ok: true, id: 'J2' }); await F.tick(10);
  ok(t.hid() && /등록하고 제안을 보냈습니다/.test(t.B.toasts.join()), '창이 그대로면 닫음 · 제안 안내');
  t = mk('open');
  t.click(); await F.tick(5);
  t.B.calls[0].res({ ok: false, msg: '같은 노선 일감이 이미 있습니다.' }); await F.tick(10);
  ok(!t.hid() && /이미 있습니다/.test(t.B.toasts.join()) && t.B.went === 0, '거절: 창 그대로 · 까닭 안내');
  t = mk('open');
  t.click(); await F.tick(5);
  t.B.calls[0].res({ ok: true, dup: true }); await F.tick(10);
  ok(t.hid() && /새로 만들지 않았습니다/.test(t.B.toasts.join()), '같은 일감이 방금 있으면 그 안내');
  ok.end();
})();
