// (S454) 정산관리 [이 달 마감]: 다른 관리자가 먼저 마감한 뒤 낡은 화면에서 누르면 「이미 마감된 달입니다」만 뜨고 화면은 그대로(단추가 계속 「이 달 마감」)이던 것 → 그 답이면 정산을 새로 받아 화면을 맞춤
//  사용: node sbtest/ts454.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const i = A.indexOf("  $('#stCloseBtn').addEventListener('click'"), j = A.indexOf('\n  });', i) + 6;
const src = A.slice(i, j);
(async () => {
  const go = async (ans) => {
    const btn = {}, log = { toast: [], load: [] };
    const STX = { month: '2026-11', sum: { closed: false, drivers: [] } };
    const base = { STX, $: () => ({ addEventListener: (ev, fn) => { btn.fn = fn; } }), stLeaveOk: () => true, confirm: () => true, alert: () => {}, ymTitle: (m) => m, wn: String,
      toast: (m) => log.toast.push(m), loadSettle: (m, f) => log.load.push([m, f]), api: () => Promise.resolve(ans) };
    D.run(src, base); btn.fn(); await D.tick(20); return { log, STX };
  };
  const a = await go({ ok: false, msg: '이미 마감된 달입니다.' });
  ok(a.log.toast[0] === '이미 마감된 달입니다.', '1 서버 글을 알림으로');
  ok(a.log.load.length === 1 && a.log.load[0][0] === '2026-11' && a.log.load[0][1] === true && a.STX.sum === null, '2 이미 마감된 달이면 정산을 새로 받음 — ' + a.log.load.length + '번');
  const b = await go({ ok: false, msg: '정산월을 확인해 주세요.' });
  ok(b.log.toast.length === 1 && b.log.load.length === 0 && b.STX.sum, '3 다른 거절은 알림만(예전 그대로)');
  const c = await go({ ok: true });
  ok(c.log.toast[0] === '마감했습니다.' && c.log.load.length === 1, '4 마감 성공은 예전 그대로');
  ok.end();
})();
