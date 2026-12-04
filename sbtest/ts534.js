// S534: 두 앱의 「(토) 파랑 · (일) 빨강」 색칠 — 색을 입히려고 글 안에 끼우는 <span class="wkc-t">(토)</span> 조각이 그 자리의 「.pmal span { display: block; … }」 · 「.pkban span { display: block }」 같은 규칙을 물려받아, 기사앱 알림 목록 · 홈 피크 띠에서 「12/5」 / 「(토)」 / 「군포1 …」 로 줄이 세 토막 나던 것 → 끼운 조각은 늘 글 안에 그대로(색만)
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ok = F.report();
['Index.html', 'Admin.html'].forEach((f) => {
  const s = fs.readFileSync(path.join(root, 'src', f), 'utf8'), who = f === 'Index.html' ? '기사앱' : '올인원';
  const m = /st\.textContent = '(\.wkc-s\{[^']*)';/.exec(s);
  ok(!!m, who + ': 요일 색칠 꾸밈 줄이 있음');
  const css = m ? m[1] : '';
  ok(/\.wkc-s\{color:#e5484d !important\}\.wkc-t\{color:#2f6fed !important\}/.test(css), who + ': 일요일 빨강 · 토요일 파랑은 그대로');
  const r = /span\.wkc-s,span\.wkc-t\{([^}]*)\}/.exec(css), body = r ? r[1] : '';
  ok(/display:inline !important/.test(body), who + ': 끼운 (토) · (일) 조각은 줄을 바꾸지 않음(글 안에 그대로)');
  ok(/margin:0 !important/.test(body) && /padding:0 !important/.test(body) && /background:none !important/.test(body), who + ': 그 자리 규칙의 여백 · 바탕을 물려받지 않음');
  ok(/font:inherit !important/.test(body) && /opacity:1 !important/.test(body), who + ': 글자 크기 · 굵기 · 흐림도 앞뒤 글과 같게');
  ok(!/(^|[},])\.wkc-[st]\{[^}]*display/.test(css), who + ': 표 머리 칸(th)에 붙는 색칠에는 손대지 않음(span 에만)');
  // 물려받아 줄이 바뀌던 그 자리 규칙이 실제로 있는지(이 시험이 지키는 까닭)
  if (f === 'Index.html') ok(/\.pmal span \{ display: block;/.test(s) && /\.pkban span \{ display: block;/.test(s), '기사앱: 알림 목록 · 피크 띠의 「span 은 한 줄씩」 규칙은 그대로(끼운 조각만 예외)');
});
ok.end();
