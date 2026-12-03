// (S486) 올인원 휴대폰 홈 「오늘 할 일」: 완료 단추를 누르면 그 줄이 바로 빠지고 아래 줄이 그 자리로 올라옴
//  → 같은 자리를 두 번 두드리면(두 번 누름) 다른 업무까지 완료로 저장됨 (화면으로 재현: 3건 중 2건이 완료 · 안내는 한 번)
//  → 완료를 누른 직후(0.7초)에는 다음 완료 누름을 받지 않음. 그 뒤에는 예전 그대로
//  사용: node sbtest/ts486.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const a = A.indexOf("  $('#sMobBox').addEventListener('click', (e) => {"), b = A.indexOf('\n      return;\n    }', a);
ok(a > 0 && b > a, '0 휴대폰 홈 누름 처리(완료 단추 부분)를 찾음');
const src = A.slice(a, b) + '\n      return;\n    }\n  });';
(async () => {
  const dom = D.dom(), sent = [];
  let now = 5000000, paints = 0;
  const HM = { ym: '2026-12', memos: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }], pinned: [], late: [] };
  const base = { $: dom.$, HM, Date: { now: () => now }, admKeep: { setP: () => {} }, paintMob: () => { paints++; }, DSB: {}, toast: () => {}, PQ: { memoSave: (id) => { sent.push(id); return Promise.resolve({ ok: true }); } } };
  try { D.run(src, base); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); return ok.end(); }
  const tap = (id) => { const ck = { dataset: { tdck: id }, disabled: false }; dom.$('#sMobBox')._ls.click({ target: { closest: (s) => (s === '[data-tdck]' ? ck : null) } }); return ck; };
  tap('m1'); await D.tick(5);
  ok(sent.join() === 'm1' && HM.memos[0].done === true, '1 첫 누름은 그 업무를 완료로 저장');
  now += 180; tap('m2'); await D.tick(5); // 줄이 빠져 올라온 다음 업무에 같은 자리의 두 번째 두드림
  ok(sent.join() === 'm1' && !HM.memos[1].done, '2 바로 뒤(0.18초)의 두드림은 다음 업무를 완료로 만들지 않음 — 보낸 것: ' + sent.join());
  now += 400; tap('m2'); await D.tick(5);
  ok(sent.join() === 'm1', '3 0.58초 뒤에도 아직 받지 않음');
  now += 200; tap('m2'); await D.tick(5);
  ok(sent.join() === 'm1,m2' && HM.memos[1].done === true, '4 0.7초가 지나면 다음 업무도 예전처럼 완료로');
  now += 5000; tap('m3'); await D.tick(5);
  ok(sent.join() === 'm1,m2,m3', '5 그 뒤로도 하나씩 그대로');
  ok.end();
})();
