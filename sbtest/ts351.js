// (S351) 올인원 확인 기록: 아직 시작 전인 공지(예약)에 「게시 끝남」이 붙음 → 「예약」 (공지사항 메뉴와 같은 말) · 끝난 공지는 그대로 「게시 끝남」
//  사용: node sbtest/ts351.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const re = /\(n\.live \? '' : ([^)]*)\)/g; const hits = []; let m; while ((m = re.exec(A))) hits.push(m[0]);
ok(hits.length === 2, '1 확인 기록 두 곳(공지 목록 · 기사별) (' + hits.length + ')');
const lab = (n, today) => new Function('n', 'D', 'return ' + hits[0])(n, { today });
ok(hits.length && lab({ live: false, date: '2026-12-05' }, '2026-12-01') === ' · 예약', '2 시작 전 공지 = 예약');
ok(hits.length && lab({ live: false, date: '2026-11-20' }, '2026-12-01') === ' · 게시 끝남', '3 끝난 공지 = 게시 끝남');
ok(hits.length && lab({ live: true, date: '2026-12-01' }, '2026-12-01') === '', '4 게시 중 = 표시 없음');
ok(hits.every((h) => h === hits[0]), '5 두 곳이 같은 기준');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
