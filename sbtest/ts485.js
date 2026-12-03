// (S485) 기사앱 홈: 「내 스케줄이 바뀌었습니다」 [확인했습니다]를 여러 번 두드리면, 그 상자가 사라지며 올라온
//  「허위 배송완료 안내 확인」 상자의 [확인했습니다]가 같은 자리에서 눌려, 읽지 않은 안내가 확인으로 기록되던 것 (화면으로 재현: 360 폭 · 250ms 마다 5번)
//  → 확인 하나가 끝난 직후(1.2초)에는 두 상자의 [확인했습니다]를 받지 않음. 그 뒤에는 예전 그대로
//  사용: node sbtest/ts485.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const cut = (head) => { const a = X.indexOf(head); if (a < 0) return ''; const b = X.indexOf('\n  });', a); return b < 0 ? '' : X.slice(a, b + 6); };
const fk = cut("  $('#fkBox').addEventListener('click', (e) => {"), cg = cut("  $('#chgBox').addEventListener('click', (e) => {");
const helper = (/\n {2}const seenJustAcked = [^\n]*/.exec(X) || [''])[0];
ok(fk && cg, '0 두 상자의 누름 처리를 찾음');
(async () => {
  const dom = D.dom(), calls = [];
  let now = 1000000;
  const FakeDate = { now: () => now };
  const SEEN = { chg: [{ date: '2026-12-04', at: 'a' }], fk: [{ key: 'W|1' }] };
  const base = { $: dom.$, SEEN, Date: FakeDate, store: { get: () => 'tok' }, TOKEN: 't', api: (fn) => { calls.push(fn); return Promise.resolve({ ok: true, changes: [] }); }, toast: () => {}, chgPaint: () => {}, fkPaint: () => {}, seenAlertsRead: () => {}, openSched: () => {}, openAlertTarget: () => {} };
  try { D.run(helper + '\n' + fk + '\n' + cg, base); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); return ok.end(); }
  const btn = (k, v) => { const b = { dataset: {}, disabled: false, textContent: '확인했습니다' }; b.dataset[k] = v; return b; };
  const tap = (sel, k, v) => { const b = btn(k, v); dom.$(sel)._ls.click({ target: { closest: () => b } }); return b; };
  // 1) 스케줄 변경 확인 → 답이 온 바로 뒤(250ms) 같은 자리의 두드림이 허위 배송 상자에 닿음
  tap('#chgBox', 'cg', 'ok'); await D.tick(5);
  ok(calls.join() === 'api_seenAck', '1 스케줄 변경 확인은 보내짐');
  now += 250; tap('#fkBox', 'fk', 'ok'); await D.tick(5);
  ok(calls.indexOf('api_fakeAck') < 0, '2 바로 뒤(0.25초)의 두드림은 허위 배송 안내를 확인으로 보내지 않음 — 보낸 것: ' + calls.join());
  now += 700; tap('#fkBox', 'fk', 'ok'); await D.tick(5);
  ok(calls.indexOf('api_fakeAck') < 0, '3 0.95초 뒤에도 아직 받지 않음');
  // 2) 조금 뒤(1.2초 지남)에는 예전처럼 눌림
  now += 400; const b2 = tap('#fkBox', 'fk', 'ok'); await D.tick(5);
  ok(calls.filter((c) => c === 'api_fakeAck').length === 1 && b2.textContent === '보내는 중…', '4 1.2초가 지나면 [확인했습니다]가 예전처럼 보내짐');
  // 3) 허위 배송 확인 직후 스케줄 변경 상자(또 바뀐 칸이 다시 뜬 경우)도 같은 규칙
  SEEN.chg = [{ date: '2026-12-05', at: 'b' }];
  now += 100; tap('#chgBox', 'cg', 'ok'); await D.tick(5);
  ok(calls.filter((c) => c === 'api_seenAck').length === 1, '5 방금 확인이 끝난 직후 다시 뜬 스케줄 변경도 바로는 확인되지 않음');
  now += 1300; tap('#chgBox', 'cg', 'ok'); await D.tick(5);
  ok(calls.filter((c) => c === 'api_seenAck').length === 2, '6 조금 뒤에는 확인됨');
  // 4) [스케줄 보기] · [자세히 보기]는 막지 않음
  let opened = 0; base.openSched = () => { opened++; }; base.openAlertTarget = () => { opened++; };
  now += 10; tap('#chgBox', 'cg', 'see'); tap('#fkBox', 'fk', 'see');
  ok(opened === 2, '7 [스케줄 보기] · [자세히 보기]는 언제나 열림');
  ok.end();
})();
