// (S523) 정산관리 「이달 예상」 창 닫기: 위에 붙은 [✕ 닫기] · 맨 아래 [닫기] · 바깥 누르기 · Esc (정산서 창이 위에 있으면 그 창부터)
//  사용: node sbtest/ts523.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2] || '/home/claude/runner-allinone', 'src/Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
const mk = A.slice(A.indexOf('id="stFcModal"'), A.indexOf('id="stSlipModal"'));
ok(/position:sticky;top:0/.test(mk) && /id="stFcClose"[^>]*>✕ 닫기/.test(mk), '1 맨 위 [✕ 닫기] · 스크롤해도 위에 붙어 있음');
ok(/id="stFcClose2"/.test(A) && /closest\('#stFcClose2'\)\) fcClose\(\)/.test(A), '2 표 맨 아래 [닫기]');
ok(/e\.target === \$\('#stFcModal'\)/.test(A), '3 바깥(어두운 곳)을 누르면 닫힘');
ok(/e\.key === 'Escape' && !\$\('#stFcModal'\)\.classList\.contains\('hidden'\) && \$\('#stSlipModal'\)\.classList\.contains\('hidden'\)/.test(A), '4 Esc (예상 정산서 창이 열려 있으면 그 창부터)');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
