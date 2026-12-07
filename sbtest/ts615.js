// S615 대시보드 「팀즈 리포트」: 정적 검사 · 브라우저 시험은 ts612-browser.js (로컬 시험 서버 server3.js 9항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
ok(/const TEAMS_FOLDER = '1amSv050FcqYrvLiNF2fSqKg6CIopOmhM';/.test(eng) && /function adm_teamsReport\(token, fresh(, key, fileId)?\)/.test(eng), '1 팀즈 리포트 폴더 · 서버 함수');
ok(/auth\/drive\.readonly/.test(eng) && !/auth\/drive'/.test(eng), '2 드라이브는 읽기 전용 권한으로만');
ok(/'oauth2\.googleapis\.com', 'fcm\.googleapis\.com', 'www\.googleapis\.com'[\],]/.test(eng) && /if \(r\.b64\)/.test(eng) && /if \(o\.sbBase64\) r\.b64 = true;/.test(eng), '3 엔진: 구글 드라이브 주소만 더 엶 · 파일 받기(base64)');
ok(/f\.name <= today/.test(eng) && /cache_\(\)\.put\(key, s, 300\)/.test(eng), '4 오늘(없으면 지난 가장 최근) 폴더 · 5분 기억');
ok(/week \+ tmHtml\(\)/.test(adm) && /rpMk\('teams', '팀즈 리포트'/.test(adm) && /data-tm="sh"/.test(adm), '5 화면: 이번 주 근무 인원 아래 팀즈 리포트 · 시트 고르기');
ok(/<b>보기<\/b> 권한으로 공유/.test(adm), '6 화면: 폴더 공유가 안 됐을 때 안내 (서비스 계정 이메일)');
