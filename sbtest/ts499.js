// S499 PC 설치 파일로 연 관리자 화면(?inst=1): 로그인 화면이 열린 창을 모두 닫아도 설치 안내 창은 다시 뜸 · 설치를 누르면 더는 안 뜸
//  사용: node sbtest/ts499.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2] || '/home/claude/runner-allinone', 'src/Admin.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const sl = A.slice(A.indexOf('function showLogin(exp)'), A.indexOf('let me = null;'));
ok(sl.indexOf("$$('.modal').forEach") >= 0 && sl.indexOf('admInstPending()') > sl.indexOf("$$('.modal').forEach"), '1 로그인 화면: 창을 닫은 뒤 설치 안내 창을 다시 띄움');
ok(/window\.admInstPending = \(\) => \{ if \(\$\('#aInstGo'\)\)/.test(A), '2 설치 버튼이 남아 있을 때만 (닫기 · 설치 누름 = 버튼 없앰)');
ok(/const ask = \(\) => \{[^}]*g0\.remove\(\)/.test(A), '3 설치를 누르면 버튼을 없애 다시 안 뜸');
