// (S602) 올인원 휴대폰 업무스케줄: 글씨를 크게 쓰는 작은 폰(360 · 150% · 320 은 130% 부터)에서 메모 추가 · 수정 양식의 날짜 칸이
//   줄어들지 못해(격자 칸 1fr = 안의 것만큼은 벌어짐) 양식 · 달력 · 그날 상자가 화면 오른쪽 밖으로 밀려 [저장] · 글 칸 끝 · 토요일 칸이 잘림
//   → 칸을 minmax(0, 1fr) 로(PC 규칙과 같은 방식) · 날짜 칸 글자는 바로 옆 시간 칸(S590)과 같은 크기로
//  사용: node sbtest/ts602.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Admin.html');
const all = (re) => [...X.matchAll(re)].map((m) => m[1]);
ok(/\.add-row \{ display: grid; grid-template-columns: 104px 1fr; gap: 6px; \}/.test(X) && /\.memo \.edit \{ grid-column: 1 \/ -1; display: grid; grid-template-columns: 1fr 104px; gap: 6px; \}/.test(X), '0 예전 규칙 줄은 그대로 (ts590 이 지킴 · 뒤에 더함)');
const ar = all(/[\n }]\.add-row \{([^}]*)\}/g), ed = all(/[\n }]\.memo \.edit \{([^}]*)\}/g);
ok(/grid-template-columns:\s*104px minmax\(0, 1fr\)/.test(ar[ar.length - 1] || ''), '1 메모 추가 양식: 날짜 칸이 남는 자리만큼만 (마지막 규칙)');
ok(/grid-template-columns:\s*minmax\(0, 1fr\) 104px/.test(ed[ed.length - 1] || ''), '2 메모 수정 양식도 같음');
const mq = /@media \(max-width: 1100px\) \{\s*\n\s*\.memo-wrap \{([^}]*)\}/.exec(X);
ok(!!mq && /grid-template-columns:\s*minmax\(0, 1fr\)/.test(mq[1]), '3 휴대폰 한 줄 배치도 화면 너비에 맞춤 (1fr 만 쓰면 안의 것만큼 벌어짐)');
const dt = /\n\s*#memoDate, \.memo \.edit input\[data-f="date"\] \{([^}]*)\}/.exec(X);
ok(!!dt && /text-size-adjust:\s*100%/.test(dt[1]) && /-webkit-text-size-adjust:\s*100%/.test(dt[1]), '4 날짜 칸 글자는 시간 칸과 같은 크기 (줄어든 칸에서 끝 숫자가 안 잘림)');
const m590 = X.match(/\n {2}([^\n{]*#memoTime[^\n{]*) \{([^}]*)\}/);
ok(!!m590 && !/memoDate/.test(m590[1]), '5 S590 의 시간 칸 규칙은 그대로');
ok(/<input class="inp" id="memoDate" type="date"/.test(X) && /'<input class="inp" type="date" data-f="date" value="'/.test(X), '6 날짜 칸 자리 · 이름은 그대로');
ok.end();
