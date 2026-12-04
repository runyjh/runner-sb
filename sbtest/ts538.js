// S538: 기사앱 마이페이지 › 내 노선 성적 › 우리 캠프 노선 표 — 360 폭 폰에서 「수행률」 칸이 48px 라
//   내 노선 줄(굵은 글자)의 「등급 100」이 두 줄로 꺾여 줄 높이가 들쭉날쭉하던 것 (운영 수행률의 대부분이 100)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const first = /\.ca-t th:first-child, \.ca-t td:first-child \{[^}]*width:\s*(\d+)%/.exec(idx);
const second = /\.ca-t th:nth-child\(2\), \.ca-t td:nth-child\(2\) \{([^}]*)\}/.exec(idx);
ok(!!first, '첫 칸 너비 규칙');
ok(!!second, '수행률 칸 규칙이 있음');
const w2 = second && /width:\s*(\d+)%/.exec(second[1]);
ok(second && /white-space:\s*nowrap/.test(second[1]), '수행률 칸은 줄을 꺾지 않음');
/* 360 폰의 표 너비 290px: 등급 딱지 22 + 틈 4 + 굵은 13px 「100」 24 = 50px 는 들어가야 함 · 남은 세 칸(✓ · 딱지 22px)도 30px 는 돼야 함 */
ok(w2 && 290 * +w2[1] / 100 >= 50, '수행률 칸 ' + (w2 ? w2[1] : '?') + '% — 290px 표에서 50px 이상');
ok(first && w2 && 290 * (100 - +first[1] - +w2[1]) / 300 >= 30, '남은 세 칸도 30px 이상');
ok(/<table class="ca-t"><tr><th>노선<\/th><th>수행률<\/th><th>연계<\/th><th>단독<\/th><th>허위<\/th><\/tr>/.test(idx), '표 칸 순서는 그대로 (둘째 칸 = 수행률)');
console.log(fails ? 'FAILED ' + fails : 'ts538 ok'); process.exit(fails ? 1 : 0);
