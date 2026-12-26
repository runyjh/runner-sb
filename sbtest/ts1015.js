// (S1015) 기사앱 마감 보고 「다른 아이디로 협업」 줄: 휴대폰은 입력 글자가 16px 라 세 칸 한 줄(1.5 : 1 : .8)에서 아이디 · 노선 글자가 잘리던 것
//  → 휴대폰 너비에서 아이디 칸은 한 줄 전체, 노선 · 수량은 아랫줄 반반 (PC 는 그대로)
//  사용: node sbtest/ts1015.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(/\n  \.eo-g3 \{ display: grid; grid-template-columns: 1\.5fr 1fr \.8fr; gap: 6px; \}/.test(ix), '1 PC 쪽 세 칸 한 줄은 그대로');
ok(/@media \(max-width: 640px\) \{ input:not\(\[type=checkbox\]\):not\(\[type=radio\]\), select, textarea \{ font-size: 16px !important; \} \}/.test(ix), '2 휴대폰 입력 글자 16px (그대로)');
const m = /@media \(max-width: 640px\) \{ \.eo-g3 \{ grid-template-columns: ([^;]+); \} \.eo-g3 select\[data-f=login\] \{ grid-column: 1 \/ -1; \} \}/.exec(ix);
ok(!!m, '3 휴대폰 너비에서 아이디 칸이 한 줄 전체를 씀');
// 360 폰: 화면 360 − 바깥 여백(칸 274px 쯤) → 아랫줄 두 칸 너비와 글자 폭(16px 굵은 글자 한글 한 자 16px 쯤)
const cols = m ? m[1].trim().split(/\s+/).length : 3, row = 274, gap = 6, cell = (row - gap * (cols - 1)) / cols, room = cell - 10 - 26;
ok(cols === 2 && room >= 88, '4 아랫줄 노선 칸에 「✏️ 직접 입력」(87px 쯤)이 들어감 (칸 안쪽 ' + Math.round(room) + 'px)');
ok(/<select data-f="login"/.test(ix) && /<div class="eo-g3">' \+ idSel \+ cSel \+ '<input type="number"/.test(ix), '5 협업 줄 차례(아이디 · 노선 · 수량)는 그대로');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
