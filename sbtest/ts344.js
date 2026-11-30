// (S344) 올인원 휴대폰: 품앗이 일감 창의 정보 표가 네 칸이라 값 칸이 좁아 글자가 한 자씩 세로로 깨짐 → 760px 아래에서는 이름 · 값 두 칸
//  사용: node sbtest/ts344.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(/\.pa-d \{ display: grid; grid-template-columns: 110px 1fr 110px 1fr;/.test(A), '1 PC 는 네 칸 그대로');
const m = A.match(/@media \(max-width: 760px\) \{ \.pa-d \{ grid-template-columns: ([^;]+); \}/);
ok(!!m && m[1].trim().split(/\s+(?![^(]*\))/).length === 2, '2 휴대폰 너비에서는 두 칸 (' + (m ? m[1] : '없음') + ')');
ok(/@media \(max-width: 760px\) \{[^\n]*\.pa-d > div:empty \{ display: none; \}/.test(A), '3 줄 맞춤용 빈 칸은 휴대폰에서 숨김');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
