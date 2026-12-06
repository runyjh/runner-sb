// (S601) 올인원 휴대폰 배번호 관리: 글씨를 크게 쓰는 폰(360 · 130% 부터)에서 맨 위 탭 [신규 배번호 신청 N] · [배번호 재허가 신청]의 글이
//   두 줄로 접히는데 탭 높이가 30px 고정이라 아랫줄이 탭 밖으로 나가 바로 아래 상태 줄(전체 · 작성 …)과 겹침 → 이 탭만 글 높이만큼 늘어남
//  사용: node sbtest/ts601.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Admin.html');
const seg = /\n\s*\.seg button \{([^}]*)\}/.exec(X);
ok(!!seg && /height:\s*30px/.test(seg[1]) && /padding:\s*0 14px/.test(seg[1]), '0 다른 탭 묶음의 크기 규칙은 그대로 (보통 글씨는 예전 모양)');
const bk = [...X.matchAll(/\n\s*#bKind button \{([^}]*)\}/g)].map((m) => m[1]).join(';');
ok(/height:\s*auto/.test(bk), '1 배번호 탭은 높이가 고정이 아님 (글이 두 줄이면 함께 늘어남)');
ok(/min-height:\s*30px/.test(bk), '2 한 줄일 때는 예전과 같은 30px');
ok(X.indexOf('#bKind button {') > X.indexOf('.seg button {'), '3 탭 묶음 규칙 뒤에 와서 이김');
ok(/<div class="seg" id="bKind"[^>]*>\s*<button type="button" data-kind="신규"/.test(X), '4 탭 자리 · 글은 그대로');
ok.end();
