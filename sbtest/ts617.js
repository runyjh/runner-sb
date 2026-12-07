// S617 팀즈 리포트 접기 · 펼치기 (기억) · 브라우저 시험은 ts617-browser.js (11항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const adm = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..'), 'admin', 'index.html'), 'utf8');
ok(/data-tm="fold"/.test(adm) && /localStorage\.setItem\(S\.ls \+ 'Fold'/.test(adm) && /if \(S\.fold\) return '<div class="db-card" id="' \+ S\.id \+ '">' \+ top \+ '<\/div>';/.test(adm), '1 접기 단추 · 접으면 머릿글만 · 접은 상태 기억');
