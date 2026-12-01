// (S444) 기사앱 정산서 › 노선별 내역: 가중치가 있는 표(6칸)는 작은 폰(360 · 396)에서 건수 · 단가 · 금액이 옆 칸과 붙거나 표 밖으로 나감
//  → 6칸 표에만 이름표(sl-al6)를 붙이고 좁은 화면(430 이하)에서만 글자 · 여백을 줄임 · 칸 너비 비율(S438)과 4칸 표 · 일자별 표는 그대로
//  사용: node sbtest/ts444.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? '통과 ' : '문제 ') + m); if (!c) bad++; };
ok(/<table class="sl-tbl sl-al' \+ \(hasInc \? ' sl-al6' : ''\) \+ '">' \+ \(hasInc \? '<colgroup>/.test(ix), '1 가중치가 있는 표(6칸)에만 sl-al6');
const m = ix.match(/@media \(max-width: 430px\) \{ \.sl-al6 \{ font-size: ([\d.]+)px;[^}]*\} \.sl-al6 th, \.sl-al6 td \{ padding: 9px (\d+)px; \}/);
ok(!!m && Number(m[1]) <= 12 && Number(m[2]) <= 1, '2 좁은 화면에서만 글자 12px 이하 · 옆 여백 1px 이하');
ok(/col style="width:16%"><col style="width:15%"><col style="width:14%"><col style="width:14%"><col style="width:17%"><col style="width:24%">/.test(ix), '3 칸 너비 비율은 S438 그대로');
ok(/\.sl-al \{ table-layout: fixed; font-size: 13\.5px; \}/.test(ix), '4 넓은 화면 · 4칸 표의 글자 크기는 그대로');
// 5 좁은 화면 규칙이 4칸 표 · 일자별 표(.sl-al 만 붙은 표)에는 닿지 않음
const media = (ix.match(/@media \(max-width: 430px\) \{ \.sl-al6[\s\S]*?\}\s*\}\n/) || [''])[0];
ok(media.length > 0 && !/\.sl-al[ ,{.]/.test(media.replace(/\.sl-al6/g, '')), '5 줄인 규칙은 6칸 표에만');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
