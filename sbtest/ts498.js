// S498 PC 설치 파일(Runner_Setup.bat) → 크롬에서 ?inst=1 로 열면 설치 버튼이 든 창이 바로 뜸 (관리자 · 기사앱 모두) · PC 설치 방법 안내
//  사용: node sbtest/ts498.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2] || '/home/claude/runner-allinone';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const A = fs.readFileSync(path.join(ROOT, 'src/Admin.html'), 'utf8'), I = fs.readFileSync(path.join(ROOT, 'src/Index.html'), 'utf8');
const ai = A.slice(A.indexOf('function adminInstaller'), A.indexOf('// ───── 로그인 ─────'));
ok(/\[\?&\]inst=1/.test(ai) && /id=\\?"aInstGo\\?"/.test(ai), '1 관리자: ?inst=1 이면 [관리자 앱 설치하기] 버튼이 든 창');
ok(/d\.prompt\(\)/.test(ai) && /n >= 8/.test(ai), '2 관리자: 버튼 → 크롬 설치 창 (신호가 늦으면 4초까지 기다림 · 없으면 방법 안내)');
ok(/이미 설치/.test(ai), '3 관리자: 설치 창이 안 뜨면 「이미 설치」 안내');
const ii = I.slice(I.indexOf('(function installer()'), I.indexOf('// ───── 공지사항 ─────'));
ok(/\[\?&\]inst=1/.test(ii) && /\$\('#instPop'\)\.classList\.remove\('hidden'\);\n    }\n/.test(ii), '4 기사앱: ?inst=1 이면 로그인 전에도 설치 창');
ok(/const steps = \(\) => pc \? PC_STEPS/.test(ii) && /android \|\| samsung \|\| pc/.test(ii), '5 기사앱: PC 는 주소창 설치 아이콘 안내 · 설치 신호 기다림');
const B = fs.readFileSync(path.join(__dirname, '..', 'download', 'Runner_Setup.bat'), 'utf8');
ok(/\?inst=1/.test(B) && /Start-Process/.test(B), '6 PC 설치 파일: 크롬으로 ?inst=1 화면을 엶');
