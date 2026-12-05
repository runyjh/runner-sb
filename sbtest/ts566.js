// (S566) 기사앱 품앗이 카드 아랫줄: 글씨를 크게 쓰는 폰에서 단추가 둘인 카드(받은 일감 확정 — 내용 보기 · 확정 취소)의
//   [확정 취소]가 카드 밖으로 잘림 → 정말 안 들어갈 때만 단추를 아랫줄 오른쪽으로 (들어가면 한 줄 그대로)
//  사용: node sbtest/ts566.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const bot = [...X.matchAll(/\n?\s*\.pmc \.bot \{([^}]*)\}/g)].map((m) => m[1]).join(';');
ok(/display:\s*flex/.test(bot) && /justify-content:\s*space-between/.test(bot), '0 아랫줄 규칙을 찾음 (예전 배치 그대로)');
ok(/flex-wrap:\s*wrap/.test(bot), '1 안 들어가면 아랫줄로 넘김 (카드 밖으로 안 잘림)');
const pr = /\.pmc \.bot > \.pr:first-child:not\(:last-child\) \{([^}]*)\}/.exec(X);
ok(!!pr && /flex:\s*1 1 0/.test(pr[1]), '2 단가 칸이 줄어들 수 있을 때는 줄이 안 넘어감 (보통 글씨는 한 줄 그대로)');
const last = /\.pmc \.bot > :last-child:not\(:first-child\) \{([^}]*)\}/.exec(X);
ok(!!last && /margin-left:\s*auto/.test(last[1]), '3 넘어간 단추는 오른쪽에');
ok(/\.pmg \.gbtn \{ height: 44px; flex: 1; max-width: 200px;/.test(X), '4 일감 받기 카드의 [지원하기] 단추 크기는 그대로');
ok.end();
