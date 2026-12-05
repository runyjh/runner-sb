// (S590) 올인원: 글씨를 크게 쓰는 폰에서 너비가 정해진 좁은 시간 · 날짜 칸(업무스케줄 시간 · 메모 수정 시간 · 홈 「러너 업무스케줄」 날짜 · 변경이력 적용일)의
//   값 끝이 잘림 → 이 칸들만 글자를 키우지 않음 (기사앱 S571 과 같은 방식)
//  사용: node sbtest/ts590.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2] || 'runyjh/runner-allinone', 'Admin.html');
const m = X.match(/\n {2}([^\n{]*#memoTime[^\n{]*) \{([^}]*)\}/);
ok(!!m, '0 좁은 시간 · 날짜 칸 규칙이 있음');
const sel = m ? m[1].split(',').map((x) => x.trim()) : [];
['#memoTime', '.memo .edit input[data-f="time"]', '#dsMemoDay', '#lnD'].forEach((q, i) => ok(sel.includes(q), (i + 1) + ' ' + q + ' 칸이 규칙에 들어 있음'));
ok(m && /-webkit-text-size-adjust:\s*100%/.test(m[2]) && /[^-]text-size-adjust:\s*100%/.test(m[2]), '5 글자를 키우지 않음(두 가지 이름 모두)');
ok(!sel.includes('#memoDate') && !sel.includes('input') && !sel.includes('input[type=date]') && !sel.includes('.inp'), '6 넓은 칸은 큰 글씨 그대로');
ok(/\.add-row \{ display: grid; grid-template-columns: 104px 1fr; gap: 6px; \}/.test(X) && /\.memo \.edit \{ grid-column: 1 \/ -1; display: grid; grid-template-columns: 1fr 104px; gap: 6px; \}/.test(X), '7 시간 칸 너비(104px)는 그대로');
ok(/<input class="inp" type="time" id="memoTime"/.test(X) && /<input class="inp" type="date" id="dsMemoDay" style="width:140px;height:30px">/.test(X) && /<input class="inp" id="lnD" type="date" style="width:150px">/.test(X) && /<input class="inp" type="time" data-f="time"/.test(X), '8 네 칸이 화면에 있음');
ok.end();
