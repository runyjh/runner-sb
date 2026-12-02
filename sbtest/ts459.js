// (S459) 올인원 홈 「자동 점검」 칸: 점검이 2시간마다 같은 날 보고를 이어 채우는데, 받아 둔 보고 목록은 날짜가 바뀔 때만 다시 받아서
//  PC — 위 요약(올린 것 3)과 [자세히 보기] 목록(올린 것 1)이 서로 다름 · 휴대폰 홈 — 앱을 닫았다 열기 전까지 처음 받은 보고 그대로
//  → 요약과 목록 맨 앞이 다르면 다시 받음(요약마다 한 번) · 휴대폰 홈은 받은 지 10분이 넘었으면 다시
//  사용: node sbtest/ts459.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const lineOf = (sig) => { const a = A.indexOf(sig); return a < 0 ? '' : A.slice(a, A.indexOf('\n', a)); };
const load = lineOf('function chkLoad(done)');
const stale = A.indexOf('  function chkStale(K) {') >= 0 ? D.fnSrc(A, '  function chkStale(K) {') : '';
const row = (n) => ({ d: '2026-12-02', sum: '오늘 ' + n + '번 실행', up: Array.from({ length: n }, (_, i) => 'u' + i), wait: [], left: ['l'], miss: [], done: 60 + n, total: 94 });
const sumOf = (x) => ({ d: x.d, sum: x.sum, up: x.up.length, wait: x.wait.length, left: x.left.length, done: x.done, total: x.total });
(async () => {
  ok(!!stale, '0 낡았는지 보는 함수가 있음');
  if (!stale) return ok.end();
  let now = 1000000, calls = 0, server = [row(1)];
  const CKR = { rows: null, busy: false };
  const api = () => { calls++; return Promise.resolve({ ok: true, rows: JSON.parse(JSON.stringify(server)) }); };
  const FakeDate = { now: () => now };
  const f = new Function('CKR', 'api', 'Date', load + '\n' + stale + '\nreturn { chkLoad: chkLoad, chkStale: chkStale };')(CKR, api, FakeDate);
  await new Promise((r) => f.chkLoad(r));
  ok(CKR.rows.length === 1 && CKR.at === now, '1 받으면 받은 때를 적어 둠');
  ok(f.chkStale(sumOf(row(1))) === false && f.chkStale(null) === false, '2 요약과 목록이 같고 막 받았으면 다시 받지 않음');
  server = [row(3)];
  ok(f.chkStale(sumOf(row(3))) === true, '3 PC: 같은 날인데 요약(올린 것 3)이 목록(올린 것 1)과 다르면 낡은 것');
  ok(f.chkStale(Object.assign(sumOf(row(1)), { d: '2026-12-03' })) === false, '4 날짜가 다른 경우는 예전 규칙(S258)이 맡음');
  now += 9 * 60000; ok(f.chkStale(null) === false, '5 휴대폰 홈: 9분 뒤에는 그대로');
  now += 2 * 60000; ok(f.chkStale(null) === true, '6 휴대폰 홈: 10분이 넘으면 다시 받음');
  CKR.busy = true; ok(f.chkStale(null) === false, '7 받는 중에는 또 보내지 않음'); CKR.busy = false;
  await new Promise((r) => f.chkLoad(r));
  ok(CKR.rows[0].up.length === 3 && f.chkStale(sumOf(row(3))) === false && f.chkStale(null) === false, '8 다시 받은 뒤에는 요약과 같고 더 보내지 않음');
  ok(/if \(K && chkStale\(K\)\) \{ const sg = [^\n]*CKR\.tried2 !== sg[^\n]*chkLoad\(/.test(A), '9 PC 홈이 그릴 때 견줌 (요약마다 한 번)');
  ok(/if \(!CKR\.rows \|\| chkStale\(null\)\) chkLoad\(/.test(A), '10 휴대폰 홈이 그릴 때 견줌');
  ok(/CKR\.tried !== K\.d && \(!CKR\.rows\[0\] \|\| String\(CKR\.rows\[0\]\.d\) < String\(K\.d\)\)/.test(A), '11 날짜가 바뀌었을 때 규칙(S258)은 그대로');
  ok.end();
})();
