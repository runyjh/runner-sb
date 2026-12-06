// (S604) 기사앱 고르기 단추 묶음(.segk — 글쓰기 말머리 · 일감 구분 · 근무 가능일 구분): 글씨를 크게 쓰는 폰(130% 부터)에서
//   「중고·나눔」처럼 글이 두 줄로 접히는데 단추 높이가 44px 고정이라 아랫줄이 단추 밖으로 나가 바로 아래 「제목」 줄과 겹침 → 글 높이만큼 늘어남
//  사용: node sbtest/ts604.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const all = [...X.matchAll(/\n\s*\.segk button \{([^}]*)\}/g)].map((m) => m[1]);
ok(all.length >= 1 && /height:\s*44px/.test(all[0]) && /flex:\s*1/.test(all[0]), '0 처음 규칙은 그대로 (보통 글씨는 예전 모양)');
const last = all.slice(1).join(';');
ok(/(^|[;\s])height:\s*auto/.test(last), '1 높이가 고정이 아님 (글이 두 줄이면 함께 늘어남)');
ok(/min-height:\s*44px/.test(last), '2 한 줄일 때는 예전과 같은 44px');
ok(X.lastIndexOf('.segk button {') > X.indexOf('.segk button.on {'), '3 앞 규칙들 뒤에 와서 이김');
ok(/<div class="segk" id="bfCat"><\/div>/.test(X), '4 말머리 자리는 그대로');
ok.end();
