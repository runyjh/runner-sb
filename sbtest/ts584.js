// S584: 올인원 휴대폰 설정 화면 탭 줄 — 글씨를 크게 쓰는 폰에서 탭 글(「🏢 사업자 정보」 · 「🔗 자동 연결」)이 칸보다 길어 화면 전체가 옆으로 밀리고 글이 잘리던 것 (칸은 넷으로 똑같이 · 글은 칸 안에서 줄 바꿈)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const grid = F.line(ad, /html\.m \.cfg-tabs \{[^}]*\}/), btn = F.line(ad, /html\.m \.cfg-tabs button \{[^}]*\}/);
ok(!!grid && !!btn, 'CSS 조각: 휴대폰 설정 탭 줄');
ok(/display: grid;/.test(grid) && /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\);/.test(grid), '칸 넷이 글 길이와 상관없이 같은 너비 (1fr 만 쓰면 긴 글이 칸을 밀어냄)');
ok(!/white-space: nowrap/.test(btn) && /white-space: normal;/.test(btn) && /word-break: keep-all;/.test(btn), '탭 글은 칸 안에서 낱말 단위로 줄 바꿈');
ok(/padding: 8px 2px; font-size: 13px;/.test(btn) && /text-align: center;/.test(btn), '보통 글씨 모양(안쪽 여백 · 글자 크기 · 가운데)은 그대로');
ok((ad.match(/data-cfgt="/g) || []).length >= 5, '탭이 다섯 개 (둘째 줄로 넘어가는 탭이 있음)');
ok.end();
