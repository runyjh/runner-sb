// S536: 폰이 잠든 사이 끊긴 요청이 「시간 초과 · 1780초 기다리다 끊음」 오류로 적히던 것 (S193 규칙의 틈)
//  새 판을 받아 뒤에서(가려진 채) 다시 열린 화면은 「가려졌다」는 신호를 못 받음(HID_AT = -1) → 그때 나간 요청이 폰이 깬 뒤 끊기면 진짜 시간 초과로 셌음
//  사용: node sbtest/ts536.js <runner-allinone 폴더>
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ok = F.report();
const mk = (file) => {
  const H = F.read(root, file);
  const src = F.fnSrc(H, 'function gsCall(fn, args) {');
  const B = { now: 1000, vis: 'visible', HID_AT: -1, errs: [], perf: [], next: null };
  const fn = new Function('performance', 'document', 'errAdd', 'perfAdd', 'gsCall0', 'B', 'let HID_AT = -1; B.hid = (v) => { HID_AT = v; };\n' + src + '\nreturn gsCall;');
  const gsCall = fn({ now: () => B.now }, { get visibilityState() { return B.vis; } }, (k, f, m) => B.errs.push(k + '|' + m), (f, ms) => B.perf.push(f + '|' + Math.round(ms)), () => new Promise((res, rej) => { B.next = { res, rej }; }), B);
  return { B, gsCall, src };
};
const abort = () => { const e = new Error('aborted'); e.name = 'AbortError'; return e; };
(async () => {
  for (const [file, lim] of [['Index.html', 60], ['Admin.html', 300]]) {
    let t = mk(file);
    ok(!!t.src, file + ' 0 코드 조각');
    // 1) 가려진 채로 나간 요청(새로 열린 화면 · HID_AT 그대로 -1) → 폰이 깬 뒤(보임) 1780초 만에 끊김
    t.B.vis = 'hidden'; let p = t.gsCall('api_pmList', []).catch(() => {}); t.B.now += 1780000; t.B.vis = 'visible'; t.B.next.rej(abort()); await p;
    ok(t.B.errs.length === 1 && t.B.errs[0] === 'net|화면이 꺼져 있는 사이 끊김', file + ' 1 가려진 채 나간 요청이 깬 뒤 끊김 → 시간 초과로 세지 않음 (' + t.B.errs.join(' / ') + ')');
    // 2) 보이는 채로 나갔지만 「가려졌다」는 신호 없이 얼어붙음 → 끊는 시계가 한참 늦게 울림
    t = mk(file); p = t.gsCall('api_myInfo', []).catch(() => {}); t.B.now += 1781000; t.B.next.rej(abort()); await p;
    ok(t.B.errs.length === 1 && /^net\|화면이 꺼져/.test(t.B.errs[0]), file + ' 2 끊는 시계가 한참 늦게 울림 → 시간 초과로 세지 않음 (' + t.B.errs.join(' / ') + ')');
    // 3) 진짜 시간 초과(보이는 채 · 제때 끊김)는 그대로 적음
    t = mk(file); p = t.gsCall('api_myInfo', []).catch(() => {}); t.B.now += lim * 1000 + 40; t.B.next.rej(abort()); await p;
    ok(t.B.errs.length === 1 && t.B.errs[0] === 'timeout|' + lim + '초 기다리다 끊음', file + ' 3 진짜 시간 초과는 그대로 (' + t.B.errs.join(' / ') + ')');
    // 4) 예전 규칙(S193): 나간 뒤 가려졌다가 끊김 → 참고 기록
    t = mk(file); p = t.gsCall('api_myInfo', []).catch(() => {}); t.B.hid(t.B.now + 5); t.B.now += 20000; t.B.next.rej(abort()); await p;
    ok(t.B.errs.length === 1 && /^net\|화면이 꺼져/.test(t.B.errs[0]), file + ' 4 나간 뒤 가려졌다 끊김(S193) 그대로');
    // 5) 속도 기록: 가려진 채 나가 깬 뒤 답이 온 요청은 뺌 · 보통 요청은 그대로 적음
    t = mk(file); t.B.vis = 'hidden'; p = t.gsCall('api_pmList', []); t.B.now += 1500000; t.B.vis = 'visible'; t.B.next.res({ ok: true }); await p;
    ok(t.B.perf.length === 0, file + ' 5 가려진 채 나간 요청은 속도 기록에서 뺌 (' + t.B.perf.join(' / ') + ')');
    t = mk(file); p = t.gsCall('api_pmList', []); t.B.now += 800; t.B.next.res({ ok: true }); await p;
    ok(t.B.perf.length === 1 && t.B.perf[0] === 'api_pmList|800', file + ' 6 보통 요청은 속도 기록 그대로');
    // 7) 연결 실패는 그대로
    t = mk(file); p = t.gsCall('api_pmList', []).catch(() => {}); t.B.now += 300; t.B.next.rej(new TypeError('x')); await p;
    ok(t.B.errs.length === 1 && /^net\|/.test(t.B.errs[0]) && !/꺼져/.test(t.B.errs[0]), file + ' 7 연결 실패는 그대로 (' + t.B.errs.join(' / ') + ')');
  }
  ok.end();
})();
