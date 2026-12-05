// (S572) 기사앱 마이페이지: 글씨를 크게 쓰는 폰(150%)에서 줄 앞 그림 글자(🔔 · 📊 · 👤)가 정해진 자리(34px)보다
//   커져 옆 글에 닿음 → 그림 글자는 키우지 않음
//  사용: node sbtest/ts572.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
ok(/\.myg \.ic, \.mysub \.mylist > button \.ic \{ flex: none; width: 34px; text-align: center; line-height: 1; font-size: 26px; \}/.test(X), '0 그림 자리 규칙(34px · 26px)은 그대로');
const all = X.match(/\n {2}\.myg \.ic, \.mysub \.mylist > button \.ic \{[^}]*\}/g) || [];
ok(all.some((r) => /-webkit-text-size-adjust:\s*100%/.test(r) && /[^-]text-size-adjust:\s*100%/.test(r)), '1 마이페이지 줄 앞 그림은 글씨 크기 설정으로 커지지 않음');
ok(!/\.mylab[^{]*\{[^}]*text-size-adjust/.test(X), '2 줄의 글(.mylab)은 큰 글씨 그대로');
ok.end();
