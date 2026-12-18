// S820 기사앱: 다른 기기에서 비밀번호를 바꾸는 등 로그인이 끊겼을 때(EXPIRED) 홈 화면에 멈춰 있던 것 → 알림 확인 · 홈 스케줄 답에서도 다른 화면처럼 로그인 화면으로
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
function mk(reply, pvt) {
  const st = { tok: 'T1', cleared: 0, login: 0, toast: '', stop: 0 }, D = F.dom();
  const B = { $: D.$, store: { get: () => st.tok }, TOKEN: 'k', PVT: pvt || '', paBusy: false, paTok: 'T1', paVer: '', paList: [], paUnread: 0, paFirst: false, document: { hidden: false, getElementById: () => D.$('#x') },
    lsGet: () => '', PUSH_TOK: 'p', api: () => Promise.resolve(reply), pmAlertStop: () => { st.stop++; }, clearSession: () => { st.cleared++; st.tok = ''; }, goLogin: () => { st.login++; }, toast: (m) => { st.toast = m; },
    menuBlocked: () => false, ymdOf: () => '2026-12-19', hmSeq: 0 };
  return { st, B };
}
(async () => {
  const pa = F.fnSrc(src, 'function pollAlerts(force) {'), hm = F.fnSrc(src, 'function hmLoad(want) {');
  ok(!!pa && !!hm, '0 조각을 찾음');
  let x = mk({ ok: false, code: 'EXPIRED', msg: '로그인이 만료되었습니다.' });
  F.run(pa + '\npollAlerts(true);', x.B); await F.tick(20);
  ok(x.st.stop === 1 && x.st.cleared === 1 && x.st.login === 1, '1 알림 확인이 「로그인 만료」면 로그인 화면으로 (지움 ' + x.st.cleared + ' · 로그인 ' + x.st.login + ')');
  ok(/다시 로그인/.test(x.st.toast), '2 「다시 로그인해 주세요」 안내');
  x = mk({ ok: false, msg: '잠시 뒤 다시' });
  F.run(pa + '\npollAlerts(true);', x.B); await F.tick(20);
  ok(x.st.cleared === 0 && x.st.login === 0, '3 다른 실패(만료 아님)는 그대로 둠');
  x = mk({ ok: false, code: 'EXPIRED' }, 'PVxxxx');
  F.run(pa + '\npollAlerts(true);', x.B); await F.tick(20);
  ok(x.st.cleared === 0 && x.st.login === 0, '4 사무실 「기사앱 미리 보기」에서는 로그인 화면으로 안 보냄');
  x = mk({ ok: false, code: 'EXPIRED' });
  F.run(hm + '\nhmLoad();', x.B); await F.tick(20);
  ok(x.st.cleared === 1 && x.st.login === 1, '5 홈 「다음 출근」 답이 로그인 만료여도 로그인 화면으로');
  x = mk({ ok: false, msg: '오류' });
  F.run(hm + '\nhmLoad();', x.B); await F.tick(20);
  ok(x.st.cleared === 0, '6 홈 스케줄의 다른 실패는 그대로 「불러오지 못했습니다」');
  ok.end();
})();
