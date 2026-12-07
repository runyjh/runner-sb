// S621 카페 모집광고 1단계 (네이버 연결 · 테스트 글): 정적 검사 · 브라우저 시험은 ts621-browser.js (server3.js NC_KEYS=1 · 15항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const ts = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8'), tpl = fs.readFileSync(path.join(__dirname, 'index.template.ts'), 'utf8');
ok(/'NAVER_ID', 'NAVER_SECRET'\]/.test(ts) && /'NAVER_ID', 'NAVER_SECRET'\]/.test(tpl), '1 서버 함수: 앱 키는 비밀값 RUNNER_NAVER_ID · RUNNER_NAVER_SECRET 에서만 (코드에 없음)');
ok(/'www\.googleapis\.com', 'nid\.naver\.com', 'openapi\.naver\.com'[\],]/.test(eng), '2 엔진: 네이버 로그인 · 오픈API 주소만 더 엶');
ok(/NC_RT: encrypt_\(j\.refresh_token\)/.test(eng) && !/NC_RT: j\.refresh_token/.test(eng), '3 갱신 토큰은 암호화해서만 보관');
ok(/cache_\(\)\.put\('nc:st:' \+ state, String\(a\.id\), 900\)/.test(eng) && /c\.remove\('nc:st:' \+ state\)/.test(eng), '4 state 는 15분 · 한 번만 (다른 곳에서 온 code 는 안 받음)');
ok(/function adm_ncTest\(token, o\)/.test(eng) && /requireAdmin_\(token\)/.test(eng.slice(eng.indexOf('function adm_ncTest'), eng.indexOf('function adm_ncTest') + 300)), '5 테스트 글은 관리자 로그인 확인 후');
ok(/<a data-view="cafead">카페 모집광고<\/a>/.test(adm) && /id="view-cafead"/.test(adm) && /올린 글은 여기서 고치거나 지울 수 없습니다/.test(adm), '6 화면: 메뉴 · 지울 수 없다는 안내');
ok(/confirm\('이 게시판에 테스트 글을 올립니다/.test(adm), '7 화면: 올리기 전에 한 번 더 확인');
ok(!/client_secret/.test(adm) && !/NAVER_SECRET'/.test(adm), '8 화면에는 Secret 이 없음');
