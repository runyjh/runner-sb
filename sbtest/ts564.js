// (S564) 기사앱 품앗이 맨 위 탭(일감 주기 · 일감 받기 · 품앗이 확인): 글씨를 크게 쓰는 폰에서 줄여 보이면(S297)
//   「일감 …」 「일감 …」으로 주기 · 받기가 같은 글이 됨 → 자리가 모자라면 두 줄로 (화면 너비는 여전히 안 넘음 · 보통 글씨는 한 줄 그대로)
//  사용: node sbtest/ts564.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const rules = [...X.matchAll(/\.segm\.pmtabs button \{([^}]*)\}/g)].map((m) => m[1]);
const all = rules.join(';');
ok(rules.length >= 2, '0 탭 규칙을 찾음 (S297 줄 + 새 줄)');
ok(/white-space:\s*normal/.test(rules[rules.length - 1] || ''), '1 자리가 모자라면 줄을 바꿈 (줄여서 같은 글이 되지 않음)');
ok(/word-break:\s*keep-all/.test(all), '2 낱말 중간에서는 안 끊음');
ok(/min-width:\s*0/.test(all) && /overflow:\s*hidden/.test(all), '3 화면 너비를 넘지 않는 S297 규칙은 그대로');
ok(!/line-height/.test(all), '4 보통 글씨의 탭 높이는 그대로');
ok.end();
