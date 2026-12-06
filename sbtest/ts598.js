// (S598) 기사앱 품앗이 일감 받기: 배차 확정 · 마감 · 완료 · 취소 카드에서 [정보] 단추는 흐리게 하지 않음 (흐리면 눌러도 안 되는 줄 앎)
//  사용: node sbtest/ts598.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const I = fs.readFileSync(path.join(process.argv[2] || '/home/claude/runner-allinone', 'src/Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
const fade = (I.match(/[^}]*\{ opacity: \.45; \}/g) || []).filter((x) => /\.pmc\.s-done/.test(x)).join(' ');
ok(/\.pmc\.s-done > :not\(\.pmst\):not\(\.bot\)/.test(fade) && !/\.pmc\.s-done > :not\(\.pmst\),/.test(fade), '1 카드 아랫줄(가격 · [정보])은 통째로 흐리게 하지 않음');
ok(/\.pmc\.s-done \.bot > :not\(\.more\)/.test(fade), '2 아랫줄의 가격만 흐리게 · [정보] 단추는 그대로');
ok(/\.pmc\.s-done \.more[^{]*\{ opacity: 1;[^}]*background: #fff/.test(I), '3 [정보] 단추는 흰 바탕 · 테두리로 눌러지는 단추로 보임');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
