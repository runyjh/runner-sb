// (S479) 올인원 산재/고용 「연간」: 기사를 여럿 골라 [기사 제외] · [제외 풀기]를 누른 뒤 확인 창에서 「취소」해도(또는 바꿀 기사가 없거나 서버가 거절해도)
//  고른 기사가 모두 풀리던 것 → 실제로 바꿨을 때만 선택을 풂 (다른 일괄 단추는 취소하면 선택이 그대로)
//  사용: node sbtest/ts479.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
let src = ''; try { src = D.fnSrc(A, 'function iySkip(') || ''; } catch (e) { src = ''; }
const m = /\n {4}if \(k === 'skip1' \|\| k === 'skip0'\) return ([^\n]*)/.exec(A);
ok(src && m, '0 기사 제외 함수와 일괄 단추 줄을 찾음');
(async () => {
  if (src && m) {
    const mk = (answer, res) => {
      const st = { toast: [], loads: 0, cleared: 0, calls: 0 };
      const IY = { sel: { has: (a) => a === 'a1' || a === 'a2', clear: () => { st.cleared++; } } }, IR = { rows: [1] };
      const f = new Function('confirm', 'api', 'toast', 'IR', 'IY', 'loadInsYear', 'renderInsYear', 'r', 'k', src + '\nreturn ' + m[1]);
      const p = f(() => answer, () => { st.calls++; return Promise.resolve(res); }, (t) => st.toast.push(t), IR, IY, () => { st.loads++; }, () => {}, { drivers: [{ acct: 'a1', name: '기사1', skip: false }, { acct: 'a2', name: '기사2', skip: false }, { acct: 'a3', name: '기사3', skip: true }] }, 'skip1');
      return Promise.resolve(p).then(() => st);
    };
    try {
      const c = await mk(false, { ok: true });
      ok(c.calls === 0 && c.cleared === 0, '1 확인 창에서 취소 → 저장 안 함 · 고른 기사 그대로 — 풀림 ' + c.cleared);
      const d = await mk(true, { ok: false, msg: '거절' });
      ok(d.calls === 1 && d.cleared === 0 && d.toast.join() === '거절', '2 서버가 거절 → 안내만 · 고른 기사 그대로 — 풀림 ' + d.cleared);
      const e = await mk(true, { ok: true });
      ok(e.calls === 1 && e.cleared === 1 && e.loads === 1 && /기사1 외 1명 기사를 신고에서 뺐습니다/.test(e.toast.join()), '3 실제로 뺐으면 선택을 풀고 새로 받음 — ' + e.toast.join());
    } catch (e) { ok(false, '조각을 돌리지 못함 — ' + e); }
  }
  ok.end();
})();
