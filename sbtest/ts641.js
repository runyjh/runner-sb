// (S641) 올인원 카페 모집광고 화면을 휴대폰 너비(760px 아래)로 볼 때:
//  ① 광고 줄 = 켜기 스위치 · 글 칸 · 단추 4개(방식 찾기 · 지금 올리기 · 수정 · 삭제)가 한 줄(줄바꿈 없음)이라 글 칸이 50px 쯤으로 줄어 광고 이름 · 제목이 한두 글자씩 세로로 깨짐
//  ② 광고 수정의 게시판 줄 = 주소 · 이름 · ✕ 를 「1fr 130px auto」로 나눠 주소 칸이 70px 쯤 → 「https:/」만 보임
//  → 휴대폰 너비에서만: 광고 줄은 줄바꿈 허용(글 칸이 거의 한 줄 전체 · 단추는 아랫줄) · 게시판 줄은 주소가 한 줄 전체 · 이름 · ✕ 는 아랫줄 (PC 는 그대로)
//  사용: node sbtest/ts641.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const rules = [];
A.replace(/@media \(max-width: 760px\) \{([^\n]*?)\} \}/g, (m0, body) => { rules.push(body + '}'); return m0; });
const all = rules.join('\n');
ok(/(^|\s)\.nc-ad \{[^}]*flex-wrap: wrap/.test(all), '1 휴대폰: 광고 줄 줄바꿈 허용');
const m = /\.nc-ad-m \{ flex: 1 1 calc\(100% - (\d+)px\) \}/.exec(all);
ok(!!m && +m[1] <= 80, '2 휴대폰: 광고 글 칸은 거의 한 줄 전체(스위치 자리만 뺌)');
ok(/#ncEBoards \.nc-b \{ grid-template-columns: minmax\(0, 1fr\) auto \}/.test(all) && /#ncEBoards \.nc-b > \[data-k="url"\] \{ grid-column: 1 \/ -1 \}/.test(all), '3 휴대폰: 게시판 주소 칸은 한 줄 전체 (뒤에 오는 .nc-b 규칙보다 우선하게 #ncEBoards 로)');
// PC: 기본 규칙은 그대로
ok(/\.nc-ad \{ display: flex; gap: 8px; align-items: center;/.test(A) && /\.nc-b \{ display: grid; grid-template-columns: 1fr 130px auto;/.test(A), '4 PC: 기본 규칙 그대로');
ok(/'<div class="nc-b"><input class="inp" data-k="url"/.test(A), '5 게시판 줄의 주소 칸 표시(data-k="url")가 그대로');
ok.end();
