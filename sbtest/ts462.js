// (S462) 노선관리 › 변경이력 [추가] · 자동 제안 저장: 서버가 모든 줄을 건너뛰어도(이전 = 이후 · 라우트 코드에 숫자/영문이 없음) 「변경이력을 저장했습니다. 새로 0 · 바뀜 0」이라고 하던 것
//  → 저장된 줄이 없다고 알리고 화면(제안 목록)은 그대로 둠. 서버가 실제로 건너뛰는지도 함께 확인
//  사용: node sbtest/ts462.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report(), M = require('./_srvmini.js');
const dir = process.argv[2], A = D.read(dir, 'Admin.html');
const src = D.fnSrc(A, '  async function lnSaveRows(rows) {') + '; scope.lnSaveRows = lnSaveRows;';
(async () => {
  const S = M.start(dir, '2026-12-02T20:00:00+09:00');
  const same = S.J("adm_lineageSave('" + S.tok + "', [{ fromCamp: '군포1', fromCode: '200A', toCamp: '군포1', toCode: '200A', kind: '개명' }, { fromCamp: '군포1', fromCode: '가나', toCode: '201A', kind: '개명' }])");
  ok(same.ok && same.added === 0 && same.changed === 0, '1 서버: 이전 = 이후 · 코드가 빈 줄은 건너뜀(새로 0 · 바뀜 0)');
  const good = S.J("adm_lineageSave('" + S.tok + "', [{ fromCamp: '군포1', fromCode: '199A', toCamp: '군포1', toCode: '200A', kind: '개명' }])");
  ok(good.ok && good.added === 1, '2 서버: 맞는 줄은 저장');
  const go = async (ans) => {
    const log = { toast: [], set: 0, after: 0 }, base = { RP: { loaded: false }, lnSug: [{ on: true }], toast: (m) => log.toast.push(m), lnSet: () => { log.set++; }, rpRender: () => {}, lnAfter: () => { log.after++; }, api: () => Promise.resolve(ans) };
    D.run(src, base); await base.lnSaveRows([{}]); return { log, base };
  };
  const a = await go(same);
  ok(a.log.toast.length === 1 && !/저장했습니다/.test(a.log.toast[0]) && /저장된 줄이 없습니다/.test(a.log.toast[0]), '3 건너뛴 저장은 「저장했습니다」라고 하지 않음 — ' + a.log.toast[0]);
  ok(a.log.set === 0 && a.log.after === 0 && a.base.lnSug, '4 그때는 화면 · 제안 목록을 그대로 둠');
  const b = await go({ ok: true, added: 1, changed: 0, edges: [] });
  ok(b.log.toast[0] === '변경이력을 저장했습니다. 새로 1 · 바뀜 0' && b.log.set === 1 && b.log.after === 1, '5 저장된 줄이 있으면 예전 그대로');
  const c = await go({ ok: true, added: 0, changed: 2, edges: [] });
  ok(/바뀜 2/.test(c.log.toast[0]) && c.log.set === 1, '6 바뀐 줄만 있어도 예전 그대로');
  ok.end();
})();
