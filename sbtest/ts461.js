// (S461) 노선관리 › 변경이력 [지우기]: 다른 관리자(다른 창)가 먼저 지운 줄을 낡은 화면에서 누르면 「계보 줄을 찾을 수 없습니다」만 뜨고
//  줄은 그대로 남은 채 [지우기] 단추만 죽어 있던 것 → 그 답이면 변경이력을 새로 받아 화면을 맞춤 (새로 받기도 안 되면 단추를 다시 살림)
//  사용: node sbtest/ts461.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const src = D.fnSrc(A, '  function lnClick(e) {') + '; scope.lnClick = lnClick;';
(async () => {
  const go = async (ans, list) => {
    const del = { disabled: false, dataset: { lndel: 'L1' } }, log = { toast: [], set: [], calls: [], after: 0, idx: 0 };
    const base = { RP: { loaded: true }, confirm: () => true, toast: (m) => log.toast.push(m), lnSet: (e) => log.set.push(e), rpIndex: () => { log.idx++; }, rpRender: () => {}, lnAfter: () => { log.after++; },
      api: (fn) => { log.calls.push(fn); return fn === 'adm_lineageDel' ? Promise.resolve(ans) : (list === 'cut' ? Promise.reject(new Error('끊김')) : Promise.resolve(list)); } };
    D.run(src, base);
    base.lnClick({ target: { id: '', closest: (s) => (s === '[data-lndel]' ? del : null) } }); await D.tick(20);
    return { del, log };
  };
  const a = await go({ ok: false, msg: '계보 줄을 찾을 수 없습니다.' }, { ok: true, edges: [{ id: 'L2' }] });
  ok(a.log.toast[0] === '계보 줄을 찾을 수 없습니다.', '1 서버 글을 알림으로');
  ok(a.log.calls.join() === 'adm_lineageDel,adm_lineageList' && a.log.set.length === 1 && a.log.set[0][0].id === 'L2' && a.log.after === 1 && a.log.idx === 1, '2 못 지웠으면 변경이력을 새로 받아 다시 그림 — ' + a.log.calls.join());
  const b = await go({ ok: false, msg: '계보 줄을 찾을 수 없습니다.' }, 'cut');
  ok(b.del.disabled === false && b.log.set.length === 0, '3 새로 받기도 끊기면 단추를 다시 살림');
  const b2 = await go({ ok: false, msg: 'x' }, { ok: false, msg: 'y' });
  ok(b2.del.disabled === false, '4 새로 받기가 거절돼도 단추를 다시 살림');
  const c = await go({ ok: true, edges: [] }, null);
  ok(c.log.calls.join() === 'adm_lineageDel' && c.log.set.length === 1 && c.log.after === 1 && c.log.toast.length === 0, '5 지우기 성공은 예전 그대로');
  ok.end();
})();
