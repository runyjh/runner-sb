// S634 기사앱 첫 화면 새 디자인 — 정적 검사 · 브라우저 시험은 ts634-browser.js (seed.js 김민수 · 11항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const h = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
ok(/class="hmhd"/.test(h) && /id="hmDay"/.test(h) && /id="hTab"/.test(h), '1 파란 머리 · 다음 출근 카드 · 아래 탭');
ok(/el\.click\(\); \/\/ 타일과 똑같이/.test(h), '2 탭은 타일을 누른 것과 똑같이 (끈 메뉴 · 퇴사 안내 그대로)');
ok(/if \(menuBlocked\('sched', true\)\) \{ box\.classList\.add\('hidden'\)/.test(h), '3 스케줄을 끈 기사는 다음 출근 카드 숨김');
ok(/api\('api_mySchedule', tok, month\)/.test(h), '4 다음 출근은 내 스케줄과 같은 자료 (미리 받은 것)');
