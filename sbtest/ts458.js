// (S458) 올인원 설정 › 기사앱 「꺼도 그대로 쓰는 사람」: 사람을 골랐는데 저장이 안 되면(서버 거절 · 끊김 · 다른 저장이 도는 중) 고르기 칸에 고른 이름이 그대로 남아
//  추가된 것처럼 보이던 것(목록에는 없음) → 안 됐으면 다시 그려 고르기 칸을 처음으로 (S394 「보여 줄 기간」과 같은 종류) · 스위치 쪽은 예전 그대로
//  사용: node sbtest/ts458.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const src = D.fnSrc(A, '  function cfgAppSave(patch, pk, val, undo, okMsg) {') + '\n; scope.cfgAppSave = cfgAppSave;';
(async () => {
  const go = async (ans, busy, pk, undo) => {
    const st = { paints: 0, toasts: [], undo: 0 };
    const CFGT = { app: { menu: {}, ex: ['D1'] }, busy: !!busy };
    const reply = () => (ans === 'cut' ? Promise.reject(new Error('net')) : Promise.resolve(ans));
    const base = { CFGT, cfgAppPaint: () => { st.paints++; }, toast: (m) => st.toasts.push(m), api: reply, PQ: { send: reply } };
    D.run(src, base);
    const p = base.cfgAppSave(pk ? { menu: { my: false } } : { ex: ['D1', 'D2'] }, pk || '', pk ? { my: false } : null, undo ? () => { st.undo++; } : null, '추가했습니다.');
    if (p) await p; await D.tick(5);
    st.busy = CFGT.busy; st.ex = CFGT.app.ex; return st;
  };
  const a = await go({ ok: false, msg: '없는 기사입니다.' });
  ok(a.paints === 1 && a.toasts.join() === '없는 기사입니다.' && a.ex.join() === 'D1', '1 서버가 거절하면 다시 그림(고르기 칸이 처음으로) · 서버 글 알림 — 그린 횟수 ' + a.paints);
  const b = await go('cut');
  ok(b.paints === 1 && b.busy === false, '2 끊겨도 다시 그림 · 다음 저장을 막지 않음 — 그린 횟수 ' + b.paints);
  const c = await go({ ok: true }, true);
  ok(c.paints === 1 && c.toasts.length === 0, '3 다른 저장이 도는 중이면 보내지 않고 다시 그림 — 그린 횟수 ' + c.paints);
  const d = await go({ ok: true, menu: {}, ex: ['D1', 'D2'] });
  ok(d.paints === 1 && d.toasts.join() === '추가했습니다.' && d.ex.join() === 'D1,D2', '4 저장되면 예전 그대로 (목록에 더해짐 · 「추가했습니다.」)');
  const e = await go({ ok: false, msg: 'x' }, false, 'menu', true);
  ok(e.undo === 1 && e.paints === 1, '5 스위치: 거절되면 되돌리고 한 번 그림 (예전 그대로)');
  const f = await go('cut', false, 'menu', true);
  ok(f.undo === 0 && f.paints === 0, '6 스위치: 끊겼을 때는 예전 그대로(이 기기에 적어 둔 값으로 다시 보냄 — 손대지 않음)');
  ok.end();
})();
