// (S591) 올인원 휴대폰 정산서 창: 글씨를 크게 쓰는 폰에서 여섯 칸 노선 표(.rt)가 화면보다 넓어지고,
//   한 칸짜리 묶음(.cols · 1fr)이 그 표만큼 늘어나 위쪽 「지급 내역 · 차감 · 공제」 표의 금액 칸까지 화면 밖으로 밀리던 것
//   → 노선 표만 글자를 키우지 않음 + 묶음은 화면 너비를 넘지 않음(minmax(0, 1fr))
//  사용: node sbtest/ts591.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2] || 'runyjh/runner-allinone', 'Admin.html');
const m = X.match(/\n {4}html\.m #stSlip table\.rt \{([^}]*)\}/);
ok(!!m, '0 휴대폰 정산서 노선 표 규칙이 있음');
ok(m && /-webkit-text-size-adjust:\s*100%/.test(m[1]) && /[^-]text-size-adjust:\s*100%/.test(m[1]), '1 노선 표는 글자를 키우지 않음(두 가지 이름 모두)');
ok(m && /font-size:\s*11\.5px/.test(m[1]), '2 보통 글씨 크기(11.5px)는 그대로');
const c = X.match(/\n {4}html\.m \.slip \.cols \{([^}]*)\}/);
ok(c && /grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(c[1]) && /gap:\s*0/.test(c[1]), '3 한 칸 묶음은 안의 표가 넓어도 화면 너비를 넘지 않음');
ok(!/html\.m #stSlip (table|td|th)?[^{\n]*\{[^}]*text-size-adjust[^}]*\}[^\n]*\n[^\n]*html\.m #stSlip table:not/.test(X) && (X.match(/html\.m #stSlip[^{\n]*\{[^}]*text-size-adjust/g) || []).length === 1, '4 다른 표(지급 내역 · 공제 · 날짜별)는 큰 글씨 그대로');
ok(/\.slip \.cols \{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; \}/.test(X), '5 PC 두 칸 배치는 그대로');
ok.end();
