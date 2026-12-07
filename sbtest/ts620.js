// (S620) 대시보드 「팀즈 리포트」 · 「어드민 리포트」 칸: 한 번 받은 뒤에는 [새로고침]을 누르기 전까지 다시 안 받음
//  (그릴 때 `if (!S.r && !S.busy)` 라 tmLoad 안의 「5분 지났으면 다시」가 한 번도 안 쓰임 → 켜 둔 PC 는 아침 리포트 그대로 · 다음 날에도 어제 것)
//  → 5분이 지났으면 그릴 때 뒤에서 한 번 다시 받음 · 못 받았을 때도 시각을 적어 되풀이 요청이 없게
//  사용: node sbtest/ts620.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2] || '/home/claude/runner-allinone', 'Admin.html');
const a = ad.indexOf('  const rpLs = '), b = ad.indexOf('  function tmHtml()'), c = ad.indexOf('  function rpHtml(S) {'), d = ad.indexOf('\n', c + 30);
ok(a > 0 && b > a && c > b, '0 리포트 칸 코드를 찾음');
const line = ad.slice(c, ad.indexOf('\n', d + 1)); // function rpHtml(S) { + 첫 줄(다시 받을지 정하는 줄)
const first = line.split('\n')[1];
ok(/setTimeout\(\(\) => tmLoad\(false, S\), 800\)/.test(first), '1 그릴 때 뒤에서 받는 줄이 rpHtml 첫 줄');
function mk() {
  let now = 1000000, timers = [], calls = [], paints = 0, pend = [];
  const env = { Date: { now: () => now }, setTimeout: (f) => { timers.push(f); }, localStorage: { getItem: () => null, setItem: () => {} },
    api: (...x) => { calls.push(x); let res, rej; const p = new Promise((r1, r2) => { res = r1; rej = r2; }); pend.push({ res, rej }); return p; }, dhPaint: () => { paints++; env.draw(); } };
  const src = ad.slice(a, b) + '\n function rpHtml(S) {\n' + first + '\n return S.r ? JSON.stringify(S.r) : "wait"; }\n return { RPS, tmLoad, rpHtml };';
  const o = new Function('Date', 'setTimeout', 'localStorage', 'api', 'dhPaint', src)(env.Date, env.setTimeout, env.localStorage, env.api, env.dhPaint);
  env.draw = () => o.rpHtml(o.RPS.teams);
  const flush = () => { const t = timers; timers = []; t.forEach((f) => f()); };
  const tick = () => new Promise((r) => setImmediate(r));
  return { o, env, calls, pend, flush, tick, adv: (ms) => { now += ms; }, paints: () => paints };
}
(async () => { try {
  const T = mk(), S = T.o.RPS.teams;
  T.env.draw(); T.env.draw(); T.flush();
  ok(T.calls.length === 1 && T.calls[0][0] === 'adm_teamsReport' && T.calls[0][1] === false, '2 처음 그리면 한 번만 받음 (' + T.calls.length + ')');
  T.pend[0].res({ ok: true, v: 1 }); await T.tick(); await T.tick();
  ok(S.r && S.r.v === 1 && !S.busy, '3 받은 내용이 들어감');
  T.adv(4 * 60000); T.env.draw(); T.flush();
  ok(T.calls.length === 1, '4 5분 안에는 다시 안 받음 (' + T.calls.length + ')');
  T.adv(2 * 60000); T.env.draw(); T.env.draw(); T.flush();
  ok(T.calls.length === 2 && T.calls[1][1] === false, '5 5분이 지나 다시 그리면 한 번 새로 받음 (' + T.calls.length + ')');
  ok(S.r && S.r.v === 1 && /"v":1/.test(T.env.draw()), '6 받는 동안 지난 표 그대로');
  T.flush(); ok(T.calls.length === 2, '7 받는 중에는 또 묻지 않음');
  T.pend[1].rej(new Error('끊김')); await T.tick(); await T.tick();
  ok(S.r && S.r.v === 1 && !S.busy, '8 끊기면 지난 내용 그대로');
  T.env.draw(); T.flush(); T.env.draw(); T.flush();
  ok(T.calls.length === 2, '9 끊긴 뒤 그릴 때마다 되풀이해 묻지 않음 (' + T.calls.length + ')');
  T.adv(6 * 60000); T.env.draw(); T.flush();
  ok(T.calls.length === 3, '10 끊긴 뒤에도 5분이 지나면 다시 한 번 (' + T.calls.length + ')');
  T.pend[2].res({ ok: true, v: 2 }); await T.tick(); await T.tick();
  ok(S.r.v === 2, '11 새 내용으로 바뀜');
  // 처음부터 못 받은 경우
  const U = mk(), S2 = U.o.RPS.admin; U.env.draw = () => U.o.rpHtml(S2);
  U.env.draw(); U.flush(); U.pend[0].rej(new Error('x')); await U.tick(); await U.tick();
  U.env.draw(); U.flush(); U.env.draw(); U.flush();
  ok(U.calls.length === 1 && S2.r && S2.r.ok === false, '12 처음부터 못 받아도 한 번만 묻고 안내를 보임 (' + U.calls.length + ')');
  ok(U.calls[0][2] === 'admin', '13 어드민 리포트 칸은 자기 것을 물음');
  // [새로고침]은 언제나 바로
  U.o.tmLoad(true, S2);
  ok(U.calls.length === 2 && U.calls[1][1] === true, '14 [새로고침]은 5분 안이어도 바로 받음');
} catch (e) { ok(false, '시험이 끝까지 못 감: ' + e.message); } ok.end(); })();
