// S622 카페 모집광고 2단계 (광고 · 반복 일정 · 자동 올리기): 정적 검사 · 브라우저 시험은 ts622-browser.js (server3.js NC_KEYS=1 · 18항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const ts = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8'), ah = fs.readFileSync(path.join(__dirname, 'api-handler.js'), 'utf8');
ok(/'pushQuietFlush', 'cafeAdTick'\]/.test(ts) && /'pushQuietFlush', 'cafeAdTick'\]/.test(ah), '1 서버 함수: 예약 작업으로 cafeAdTick 만 더 부를 수 있음');
ok(/function cafeAdTick\(\)/.test(eng) && /NC_LATE = 60/.test(eng), "2 자동 올리기: 60분 넘게 늦은 칸은 건너뜀 (S788: 30 → 60)");
ok(/due\.forEach\(function \(x\) \{ keep\[x\.k\] = nowText_\(\); \}\);\s*ncSetProps_\(\{ NC_DONE/.test(eng), '3 올리기 전에 「올림」으로 먼저 적음 (같은 칸 두 번 안 올림)');
ok(/hbFail_\('cafeAdTick'/.test(eng), '4 실패하면 대시보드 경고');
ok(/if \(times\.length > 6\) fail_/.test(eng) && /slice\(0, 10\)\.forEach\(function \(b\)/.test(eng) && /L\.length >= 20/.test(eng), '5 하루 6번 · 게시판 10곳 · 광고 20개까지');
ok(/id="ncAdBox"/.test(adm) && /data-nca="now"/.test(adm) && /confirm\(cutEul\('「' \+ a\.name \+ '」'\) \+ ' 지금 '/.test(adm) /* (S624) 받침 조사 */, '6 화면: 광고 목록 · 지금 올리기 전에 확인');
