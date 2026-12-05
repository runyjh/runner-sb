// (S574) 기사앱 내 캠프 그날 명단: 글씨를 크게 쓰는 폰(150%)에서 노선 자리(84px)는 그대로인데 글자만 커져
//   「200AB」가 「200A / B」 두 줄로 갈라짐 → 노선 글자만 키우지 않음 (S567 과 같은 방식)
//  사용: node sbtest/ts574.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
ok(/\.cmate \.dt b\.rt \{ display: block; font-size: 19px; line-height: 1\.1;/.test(X), '0 노선 글자 규칙(19px)은 그대로');
ok(/\.day \.dt \{ width: 84px; flex: none;/.test(X), '0b 노선 자리 너비(84px)는 그대로');
const all = X.match(/\n {2}\.cmate \.dt b\.rt \{[^}]*\}/g) || [];
ok(all.some((r) => /-webkit-text-size-adjust:\s*100%/.test(r) && /[^-]text-size-adjust:\s*100%/.test(r)), '1 내 캠프 명단의 노선 글자는 글씨 크기 설정으로 커지지 않음');
ok(!/\.cmate[^{]*\.nm[^{]*\{[^}]*text-size-adjust/.test(X) && !/\.day \.val \{[^}]*text-size-adjust/.test(X), '2 이름 · 오른쪽 칸은 큰 글씨 그대로');
ok.end();
