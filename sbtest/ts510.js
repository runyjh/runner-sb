// (S510) 프레시백 가중요인 「연계건 95%」의 뜻: 쿠팡 기준은 기사앱 설명(연계건 프레시백 회수율)이 맞음 (대표 2026-12-03) → 올인원의 「수행률」 설명을 같은 말로
//  사용: node sbtest/ts510.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report();
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8'), I = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8'), R = fs.readFileSync(path.join(process.argv[2], 'src', 'RoutePerf.gs'), 'utf8');
const lines = (t) => t.split('\n').filter((l) => /연계건/.test(l));
const badA = lines(A).filter((l) => /연계건[^<]{0,30}수행률|수행률[^<]{0,12}연계건|누적 수행률 ' \+ S\.th1/.test(l));
ok(badA.length === 0, '1 올인원: 연계건을 「수행률」로 설명하는 줄이 없음 (' + badA.length + '줄)');
ok(/연계건 ' \+ S\.th1 \+ '% — 프레시백 회수 \(누적\)/.test(A) && /연계건 기준 \(프레시백 회수율 %\)/.test(A) && /누적 연계건 프레시백 회수율 ' \+ S\.th1/.test(A) && /연계건 해당 \(연계건 프레시백 ' \+ S\.th1/.test(A) && /'연계건\(회수\) '/.test(A), '2 올인원 표 제목 · 기준 칸 · 요약 · 설명 · 「하나만 미해당」이 프레시백 회수율로');
ok(/단독건 ' \+ S\.th2 \+ '% — 프레시백 회수 \(누적\)/.test(A) && /누적 단독건 프레시백 회수율 ' \+ S\.th2/.test(A), '3 단독건 설명은 그대로 프레시백 회수율');
ok(/누적 연계건 프레시백 회수율이 ' \+ S\.th1/.test(I) && /연계건 ' \+ S\.th1 \+ '% — 프레시백 회수/.test(I), '4 기사앱 설명은 그대로 (기준이 되는 쪽)');
ok(/num\('th1', '연계건 기준 % \(프레시백 회수율\)'/.test(R) && !/연계건 기준 % \(수행률\)/.test(R), '5 서버 설정 저장의 안내 글도 같은 말');
ok.end();
