// (S346) 글자: 기사앱 알림 화면 「✕ 를 누르면」 → 「✕를 누르면」 (S318 과 같은 기준 — 기호 · 영문 뒤 조사는 붙여 씀)
//  사용: node sbtest/ts346.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const I = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(I.includes('✕를 누르면 지워집니다.'), '1 「✕를 누르면 지워집니다.」');
ok(!/[✕×] [을를] 누르/.test(I), '2 기호와 조사 사이 빈칸 없음');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
