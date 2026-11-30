// (S345) 올인원 품앗이 일감 창 「지원자 N명」: 목록의 「지원 N명」과 같은 기준(살아 있는 지원)으로 — 예전: 취소 · 미선정까지 세어 목록 2명 · 창 3명
//  사용: node sbtest/ts345.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const m = A.match(/\n  function paAppHead\(apps\) \{[^\n]+\}\n/);
ok(!!m, '1 지원자 수를 세는 함수가 있음');
if (m) {
  const f = new Function(m[0] + '; return paAppHead;')(), S = (...a) => a.map((s) => ({ status: s }));
  ok(f(S('지원', '지원', '지원 취소')) === '지원자 2명 · 지원 취소 1명', '2 취소한 기사는 따로 (' + f(S('지원', '지원', '지원 취소')) + ')');
  ok(f(S('확정', '미선정', '지원 취소')) === '지원자 1명 · 미선정 1명 · 지원 취소 1명', '3 확정 뒤 (' + f(S('확정', '미선정', '지원 취소')) + ')');
  ok(f(S('지원', '협의 중', '제안')) === '지원자 3명' && f([]) === '지원자 0명', '4 살아 있는 지원만 있으면 예전과 같은 글');
}
ok(/esc\(paAppHead\(r\.apps\)\)/.test(A) && !/who \+ '자 ' \+ r\.apps\.length \+ '명<\/div>'/.test(A), '5 일감 창 제목 줄이 그 함수를 씀');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
