// (S563) 기사앱 품앗이 카드 아랫줄: 단가 옆 작은 글 「건당 · VAT포함」이 단추가 둘인 카드(받은 일감 확정)에서
//   좁은 폰(360 아래)이면 「건당 ·」 / 「VAT포함」으로 중간이 끊김 → 작은 글은 통째로(끊기지 않게) · 모자라면 단가 아래 줄로
//  사용: node sbtest/ts563.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const m = /\n  \.pmc \.pr small \{([^}]*)\}/.exec(X);
ok(!!m, '0 단가 옆 작은 글 규칙을 찾음');
const body = m ? m[1] : '';
ok(/white-space:\s*nowrap/.test(body), '1 작은 글은 중간에서 끊기지 않음');
ok(/display:\s*inline-block/.test(body), '2 자리가 모자라면 통째로 아랫줄로 (단가와 작은 글 사이에서만 줄바꿈)');
ok(/font-size:\s*11px/.test(body) && /margin-left:\s*2px/.test(body), '3 글자 크기 · 간격은 그대로');
ok(/won\(j0\.price\) \+ '<small>건당 · VAT포함<\/small>'/.test(X), '4 받은 일감 카드 글은 그대로');
ok.end();
