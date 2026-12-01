// (S374) 노선관리 단가표: 원청단가 대비 수수료 % 표시
//  사용: node sbtest/ts374.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const t = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const i = A.indexOf('function xpFeeN('), j = A.indexOf('function xpBn()', i);
t(i > 0 && j > i, '0 수수료 계산 함수가 있음');
const won = (v) => (v === '' || v == null ? '' : Number(v).toLocaleString('ko-KR'));
const F = new Function('won', A.slice(i, j) + '; return { n: xpFeeN, h: xpFee };')(won);
t(F.n('1000', '850') === 15 && F.n('1100', '900') === 18.2 && F.n('900', '900') === 0, '1 (원청 − 단가) ÷ 원청 · 소수 한 자리');
t(F.n('', '850') === null && F.n('1000', '') === null && F.n('0', '850') === null, '2 원청단가나 그 단가가 없으면 빈칸');
t(F.n('1000', '1100') === -10 && /danger/.test(F.h('1000', '1100')) && /역마진/.test(F.h('1000', '1100')), '3 원청보다 비싸면 빨간 글씨 (역마진)');
t(/>15\.0%</.test(F.h('1000', '850')) && F.h('', '850') === '', '4 표시 글: 15.0% (S375: 단가 칸 오른쪽 같은 줄이라 짧게)');
t(/data-xpf="' \+ k \+ '"/.test(A) && /data-pf="' \+ k \+ '"/.test(A) && /k === 'p1' \? ''/.test(A), '5 전체 단가표 · 캠프별 구분별 단가 두 곳 모두 · 원청단가 칸에는 없음');
t(/\[data-xpf\]/.test(A) && /\[data-pf\]/.test(A), '6 단가를 고치는 대로 % 다시 계산');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
