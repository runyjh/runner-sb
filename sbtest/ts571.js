// (S571) 기사앱: 글씨를 크게 쓰는 폰에서 한 줄에 둘씩 놓인 좁은 시간 · 날짜 칸(일감 주기 입차시간 · 배차일자,
//   업무 메모 시간, 공지 게시 시작일 · 종료일)의 값 끝이 잘림 → 이 칸들만 글자를 키우지 않음 (S567 과 같은 방식)
//  사용: node sbtest/ts571.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const m = X.match(/\n {2}([^\n{]*#pfTime[^\n{]*) \{([^}]*)\}/);
ok(!!m, '0 좁은 시간 · 날짜 칸 규칙이 있음');
const sel = m ? m[1].split(',').map((x) => x.trim()) : [];
['#pfTime', '#pqTime', '#pfDate', '#mmTime', '#neStart', '#neEnd'].forEach((q, i) => ok(sel.includes(q), (i + 1) + ' ' + q + ' 칸이 규칙에 들어 있음'));
ok(m && /-webkit-text-size-adjust:\s*100%/.test(m[2]) && /[^-]text-size-adjust:\s*100%/.test(m[2]), '7 글자를 키우지 않음(두 가지 이름 모두)');
ok(!sel.includes('#suQualDate') && !sel.includes('input[type=time]') && !sel.includes('input'), '8 넓은 칸(회원가입 자격 취득일 등)은 큰 글씨 그대로');
ok(/\.mc \.v, \.mc \.cwk, \.mc \.vq, \.pmtb, #pmmSeg em \{ -webkit-text-size-adjust: 100%; text-size-adjust: 100%; \}/.test(X), '9 S567 규칙은 그대로');
['pfTime', 'pfDate', 'mmTime', 'neStart', 'neEnd'].forEach((id, i) => ok(new RegExp('<input type="(time|date)" id="' + id + '"').test(X), (10 + i) + ' ' + id + ' 칸이 화면에 있음'));
ok(/<input type="time" id="pqTime"/.test(X), '15 pqTime 칸이 화면에 있음');
ok.end();
