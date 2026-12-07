// S623 카페 모집광고: 원본 글 가져오기 · 지울 이전 글 — 정적 검사 · 브라우저 시험은 ts623-browser.js (server3.js NC_KEYS=1 · 14항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
ok(/'openapi\.naver\.com', 'apis\.naver\.com'\]/.test(eng), '1 엔진: 카페 글 읽기 주소(apis.naver.com)만 더 엶');
ok(/function ncClean_\(h\)/.test(eng) && /<script\[\\s\\S\]\*\?<\\\/script>/.test(eng), '2 원본 HTML 에서 스크립트를 뺌');
ok(/String\(g\.r\.errorCode\) === '4003'/.test(eng), '3 「삭제되었거나 존재하지 않는 게시글」(4003)일 때만 지운 것으로 봄');
ok(!/function adm_ncDelete|\/articles\/[^'"]*\/delete/.test(eng), '4 카페 글을 서버가 지우지는 않음 (반자동 · 대표가 카페에서 지움)');
ok(/id="ncOldBox"/.test(adm) && /id="ncESrc"/.test(adm) && /id="ncEPeek"/.test(adm), '5 화면: 원본 글 칸 · 불러와 보기 · 지울 이전 글');
