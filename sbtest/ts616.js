// S616 팀즈 리포트: 공유 안 된 폴더가 「날짜 폴더 없음」으로 보이던 것 → 폴더를 먼저 열어 보고 공유 안내 · 브라우저 시험은 ts616-browser.js (10항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const eng = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..'), 'engine.js'), 'utf8');
const i = eng.indexOf('function teamsReport_('), a = eng.indexOf("/drive/v3/files/' + encodeURIComponent(root)", i), b = eng.indexOf("'name desc')", i);
ok(a > i && a < b && /return teamsSetupErr_\(\{ code: fr\.getResponseCode\(\)/.test(eng), '1 날짜 폴더를 찾기 전에 팀즈 리포트 폴더 자체를 열어 봄 (안 열리면 공유 안내)');
