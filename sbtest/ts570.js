// (S570) 기사앱 알림 화면 윗줄(← 알림 · 모두 읽음 · 모두 지우기): 글씨를 크게 쓰는 폰에서 [모두 지우기]가
//   화면 밖으로 나가 잘리고 화면 전체가 옆으로 밀림 → 자리가 모자라면 아랫줄 오른쪽으로
//  사용: node sbtest/ts570.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const m = X.match(/#v-pmalerts \.topbar \{([^}]*)\}/);
ok(!!m, '0 알림 화면 윗줄 규칙이 있음');
ok(m && /flex-wrap:\s*wrap/.test(m[1]), '1 자리가 모자라면 줄을 바꿈');
ok(m && /justify-content:\s*flex-end/.test(m[1]), '2 넘어간 단추는 오른쪽에');
ok(/#v-pmalerts \.topbar \.btn \{[^}]*white-space:\s*nowrap/.test(X), '3 단추 글은 중간에서 안 끊김');
ok(/\.topbar \{ display: flex; align-items: center; gap: 8px; margin: 0 0 16px; \}/.test(X), '4 다른 화면의 윗줄 규칙은 그대로');
ok(/id="paAll"[^>]*margin-left:auto/.test(X), '5 보통 글씨에서는 한 줄 · 단추가 오른쪽 (그대로)');
ok.end();
