// S618 대시보드 「어드민 리포트」(구글 드라이브 퀵플렉스 리포트 폴더의 오늘 날짜 엑셀) · 브라우저 시험은 ts618-browser.js (6항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
ok(/admin: \{ folder: '18LtxHDZm8clFkq7T0oq17tqq2eT3_KQo', set: 'adminRepFolder', mode: 'flat' \}/.test(eng), '1 어드민 리포트 폴더 (폴더 바로 안 · 이름에 날짜)');
ok(/function adm_teamsReport\(token, fresh, key, fileId\)/.test(eng) && /d <= today/.test(eng), '2 같은 서버 함수로 (오늘 · 없으면 가장 최근 날짜 · 하루 여러 파일 고르기)');
ok(/rpMk\('admin', '어드민 리포트', 'arCard', 'ar'\)/.test(adm) && /return rpHtml\(RPS\.teams\) \+ rpHtml\(RPS\.admin\);/.test(adm), '3 화면: 팀즈 리포트 아래 어드민 리포트 (접기 · 시트 · 파일 고르기 따로)');
ok(/\[율률\]/.test(adm) && /cols \* 64/.test(adm), '4 완료율 · 회수율은 백분율 · 칸 많은 표는 가로로 넘김');
