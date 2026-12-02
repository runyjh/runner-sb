// (S466) 올인원 홈 「확인할 것」: 새 지원이 들어오면 「품앗이 새 신청」 (외부용이 꺼진 운영) — 바로 위 숫자 칸은 「새 지원」 · 11-29 용어 기준(품앗이의 신청 → 지원 · 내부용도)에 어긋남
//  사용: node sbtest/ts466.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const src = fs.readFileSync(path.join(process.argv[2], 'src', 'Home.gs'), 'utf8');
ok(src.indexOf('품앗이 새 신청') < 0, '서버 홈 코드에 「품앗이 새 신청」 글자가 없음');
const lab = (on) => s.J("(function () { pmExtOn_ = function () { return " + on + "; }; pmData_ = function () { return { jobs: [{ id: 'J1', status: PST.OPEN, date: '2026-12-05', camp: '군포1 캠프', route: '200A' }], apps: [{ jobId: 'J1', status: PAST.APPLY, name: '기사0' }] }; }; var t = homeMain_().todo.filter(function (x) { return x.k === 'pmApply'; })[0]; return t ? t.label + ' ' + t.n : ''; })()");
ok(lab(false) === '품앗이 새 지원 1', '외부용이 꺼진 운영: 「품앗이 새 지원」 — ' + lab(false));
ok(lab(true) === '품앗이 새 지원 1', '외부용이 켜져 있어도 같은 말 — ' + lab(true));
ok.end();
