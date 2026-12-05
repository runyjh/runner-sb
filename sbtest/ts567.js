// (S567) 기사앱 내 스케줄 · 내 캠프 달력 칸: 글씨를 크게 쓰는 폰에서 칸 너비는 그대로인데 글자만 커져
//   「200AB」가 「200A」로, 「203AB」가 「203A」로 잘려 다른 노선처럼 읽힘 → 달력 칸 글자 · 숫자 배지는 키우지 않음
//  사용: node sbtest/ts567.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const m = [...X.matchAll(/\n\s*([^{}\n]*)\{([^}]*text-size-adjust:\s*100%[^}]*)\}/g)].find((q) => /\.mc \.v/.test(q[1]));
ok(!!m, '0 달력 칸 글자를 키우지 않는 규칙이 있음');
const sel = m ? m[1].split(',').map((q) => q.trim()) : [], body = m ? m[2] : '';
ok(sel.includes('.mc .v'), '1 노선 칸');
ok(sel.includes('.mc .cwk') && sel.includes('.mc .vq'), '2 캠프 인원 줄 · 물량 줄');
ok(sel.includes('.pmtb') && sel.includes('#pmmSeg em'), '3 품앗이 탭의 숫자 배지');
ok(/-webkit-text-size-adjust:\s*100%/.test(body), '4 삼성 인터넷 · 옛 크롬용 이름도 함께');
ok(!sel.some((q) => /^\.mc$|\.mc \.n|\.dsel|body|html/.test(q)), '5 날짜 숫자 · 그날 카드는 큰 글씨 그대로');
ok(/\.mc \.v \{[^}]*white-space: nowrap/.test(X) && /@media \(max-width: 380px\) \{ \.mc \.v:not\(\.long\) \{ font-size: 9\.5px/.test(X), '6 예전 규칙(S196)은 그대로');
ok.end();
