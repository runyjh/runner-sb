// (S336) 글자: 기사앱 품앗이 날 「서브아이디 ○○ 로 출근」 → 「서브아이디 ○○로 출근」 (조사는 붙여 씀)
//  사용: node sbtest/ts336.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const C = fs.readFileSync(path.join(process.argv[2], 'src', 'Code.gs'), 'utf8');
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
t((C.match(/x\.text \+= ' · 서브아이디 ' \+ up\[d\] \+ '로 출근'/g) || []).length === 2, '1 한 달 · 내 캠프 두 곳 모두 「○○로 출근」');
t(!/' 로 출근'/.test(C), '2 띄어 쓴 것이 남아 있지 않음');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
