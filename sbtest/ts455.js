// (S455) 정산관리 [이 달 마감] · [마감 해제]: 누른 뒤 뜨는 안내(「마감했습니다.」 · 「마감을 풀었습니다. 지금 금액을 기억해 두었다가, 다시 마감할 때 바뀐 기사에게 알림을 보냅니다.」)를
//  바로 뒤의 새로 받기가 「다시 계산했습니다.」로 덮어써 읽을 수 없던 것 → 새로 받은 뒤에도 그 안내 글 · 보통 [다시 계산]은 예전 그대로
//  사용: node sbtest/ts455.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const i = A.indexOf("  $('#stCloseBtn').addEventListener('click'"), j = A.indexOf('\n  });', i) + 6;
const src = D.fnSrc(A, '  function loadSettle(month, fresh) {') + '\n' + A.slice(i, j);
(async () => {
  const go = async (closed, monthAns) => {
    const btn = {}, toasts = [], dom = D.dom();
    const STX = { month: '2026-11', sum: { closed: closed, drivers: [] }, tab: 'list' };
    const base = { STX, $: (s) => { const e = dom.$(s); if (s === '#stCloseBtn') e.addEventListener = (ev, fn) => { btn.fn = fn; }; return e; }, stLeaveOk: () => true, confirm: () => true, alert: () => {}, ymTitle: (m) => m, wn: String,
      toast: (m) => toasts.push(m), api: (fn) => Promise.resolve(fn === 'adm_stlClose' ? { ok: true } : (monthAns || { ok: true, month: '2026-11', months: ['2026-11'], summary: { closed: !closed, drivers: [] } })) };
    D.run(src + '\n; scope.loadSettle = loadSettle;', base);
    return { btn, toasts, STX, base };
  };
  const LONG = '마감을 풀었습니다. 지금 금액을 기억해 두었다가, 다시 마감할 때 바뀐 기사에게 알림을 보냅니다.';
  const a = await go(true); a.btn.fn(); await D.tick(30);
  ok(a.toasts[a.toasts.length - 1] === LONG && a.toasts.indexOf('다시 계산했습니다.') < 0, '1 마감 해제: 새로 받은 뒤에도 안내 글이 남음 — 마지막 알림 「' + String(a.toasts[a.toasts.length - 1]).slice(0, 20) + '…」');
  const b = await go(false); b.btn.fn(); await D.tick(30);
  ok(b.toasts[0] === '마감했습니다.' && b.toasts[b.toasts.length - 1] === '마감했습니다.', '2 마감: 마지막 알림도 「마감했습니다.」 — ' + JSON.stringify(b.toasts));
  // 그 뒤 보통 [다시 계산]은 예전 글
  b.base.loadSettle('2026-11', true); await D.tick(30);
  ok(b.toasts[b.toasts.length - 1] === '다시 계산했습니다.', '3 그 뒤 [다시 계산]은 「다시 계산했습니다.」(안내 글이 남아 따라다니지 않음)');
  // 새로 받기가 거절되면 서버 글
  const c = await go(true, { ok: false, msg: '정산을 불러오지 못했습니다.' }); c.btn.fn(); await D.tick(30);
  ok(c.toasts[c.toasts.length - 1] === '정산을 불러오지 못했습니다.', '4 새로 받기가 거절되면 그 글이 보임');
  c.base.loadSettle('2026-11', false); await D.tick(30);
  ok(!c.STX.say, '5 쓰고 난 안내 글은 비움');
  ok.end();
})();
