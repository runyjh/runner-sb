// (S599) 기사앱 품앗이 일감 받기 카드: 글씨를 크게 쓰는 폰(360 · 130% 부터)에서 [품앗이 지원하기] 단추가 좁아져
//   글이 두세 줄로 접히고 아랫줄이 단추(44px) 밖으로 잘림 → 글이 한 줄로 안 들어가면 단추를 아랫줄로 넘김 (S566 의 flex-wrap 에 기댐)
//  사용: node sbtest/ts599.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const g = [...X.matchAll(/\.pmg \.gbtn \{([^}]*)\}/g)].map((m) => m[1]).join(';');
ok(/height:\s*44px/.test(g) && /flex:\s*1;/.test(g) && /max-width:\s*200px/.test(g), '0 단추 크기 규칙은 그대로 (보통 글씨는 예전 모양)');
ok(/min-width:\s*max-content/.test(g), '1 단추는 글 한 줄 너비보다 좁아지지 않음 (글이 접혀 잘리지 않음)');
const bot = [...X.matchAll(/\n?\s*\.pmc \.bot \{([^}]*)\}/g)].map((m) => m[1]).join(';');
ok(/flex-wrap:\s*wrap/.test(bot), '2 안 들어가면 아랫줄로 넘어감 (S566)');
const last = /\.pmc \.bot > :last-child:not\(:first-child\) \{([^}]*)\}/.exec(X);
ok(!!last && /margin-left:\s*auto/.test(last[1]), '3 넘어간 단추는 오른쪽에');
ok(!/\.pmg \.gbtn \{[^}]*white-space:\s*normal/.test(X), '4 단추 글을 접는 규칙이 없음');
ok.end();
