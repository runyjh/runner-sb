// (S568) 기사앱 달력 칸: 아주 좁은 폰(320px)에서 보통 글씨인데도 「200AB」 끝 글자가 잘림 (S196 은 360px 까지만 맞춤)
//  사용: node sbtest/ts568.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const m = X.match(/@media \(max-width: 340px\) \{ \.mc \.v:not\(\.long\) \{([^}]*)\}/);
ok(!!m, '0 320px 폰용 규칙이 있음');
const fs = m ? +((m[1].match(/font-size:\s*([\d.]+)px/) || [])[1]) : 0;
ok(fs > 0 && fs < 9.5 && fs >= 8, '1 글자를 S196(9.5px)보다 조금 더 줄임 (8px 아래로는 안 줄임)');
ok(/@media \(max-width: 380px\) \{ \.mc \.v:not\(\.long\) \{ font-size: 9\.5px/.test(X), '2 360px 폰 규칙(S196)은 그대로');
ok(X.indexOf('@media (max-width: 340px) { .mc .v:not(.long)') > X.indexOf('@media (max-width: 380px) { .mc .v:not(.long)'), '3 좁은 쪽 규칙이 뒤에 있어 이김');
ok.end();
