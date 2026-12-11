// S669 공지 본문 안 인터넷 주소를 누르면 열리는 링크로 (기사앱 · 관리자 미리보기 같은 함수)
const fs = require('fs'), path = require('path'), vm = require('vm');
const W = process.env.W51 || '/home/claude/w51';
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
for (const f of ['Index.html', 'Admin.html']) {
  const s = fs.readFileSync(path.join(W, 'src', f), 'utf8');
  const src = s.match(/  function ntRich\(t\) \{[\s\S]*?\n  \}/)[0];
  const ntRich = vm.runInNewContext(src + '; ntRich');
  const url = 'https://drive.google.com/drive/folders/1Qj9tX0nKRUJlh_AhHoVPoOijzXEzTCVO';
  let h = ntRich('수정 방법을 영상으로 제공해드립니다.\n' + url);
  ok(h.includes('<a href="' + url + '" target="_blank" rel="noopener noreferrer" class="ntlink">' + url + '</a>'), f + ' 1 구글 드라이브 주소가 링크로');
  h = ntRich('보기: ' + url + '.');
  ok(h.includes(url + '</a>.'), f + ' 2 끝의 마침표는 링크 밖');
  h = ntRich('[빨강]https://a.com/x[/빨강] **https://b.com**');
  ok(h.includes('<span class="nc-빨강"><a href="https://a.com/x"') && h.includes('<b><a href="https://b.com"'), f + ' 3 색 · 굵게 안의 주소도 링크 · 꾸밈 그대로');
  h = ntRich('https://x.com/?a=1&b="2"<script>');
  ok(!/<script>/.test(h) && !/href="[^"]*"2/.test(h) && h.includes('href="https://x.com/?a=1&amp;b='), f + ' 4 주소 안 따옴표 · 꺾쇠로 속성 밖으로 못 나감');
  ok(ntRich('javascript:alert(1)').indexOf('<a') < 0 && ntRich('www.naver.com').indexOf('<a') < 0, f + ' 5 http(s) 주소만 링크');
  ok(/a\.ntlink \{ color: #1c64f2; text-decoration: underline/.test(s), f + ' 6 링크 모양 (파랑 밑줄)');
}
