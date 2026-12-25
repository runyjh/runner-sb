// (S1001) 용차 칸 가리기: 여러 줄 칸의 둘째 줄에 적힌 용차(업체 · 아이디 · 부담 금액)도 기사앱으로 안 나감 · 한 줄 칸 · 보통 칸은 예전 그대로
//  사용: node sbtest/ts1001.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), s = M.start(process.argv[2], '2026-12-01T17:00:00+09:00');
const R = []; const rep = (g, m) => { R.push(g); console.log((g ? '정상 ' : '문제 ') + m); };
const f = (v) => s.J('schNoBear_(' + JSON.stringify(v) + ')');
const two = f('200A\n용차 비밀업체 (secretid77) [200A · 부담 기사1 7773]');
rep(two === '200A\n용차', '1 둘째 줄 용차는 「용차」만: ' + JSON.stringify(two));
rep(!/비밀업체|secretid77|7773/.test(f('용차 비밀업체 (secretid77) [200A · 부담 기사1 7773]\n200B')), '2 첫 줄 용차 + 둘째 줄 노선도 가림');
rep(f('용차 비밀업체 (secretid77) [200A · 부담 기사1 7773]') === '용차', '3 한 줄 용차 칸은 예전 그대로 「용차」');
rep(f('200A\n201B') === '200A\n201B' && f('200AB') === '200AB' && f('휴무') === '휴무', '4 보통 칸은 그대로');
rep(f('용차') === '용차' && f('') === '', '5 「용차」 한 낱말 · 빈 칸은 그대로');
const bad = R.filter((x) => !x).length; console.log(bad ? '문제 ' + bad + '가지' : '모두 정상 (' + R.length + ')'); process.exit(bad ? 1 : 0);
