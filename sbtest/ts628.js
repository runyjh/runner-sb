// S628 (대표 승인 12-07 「둘 다 올려」 · 예전 정하실 것 21): 공개 저장소의 실제 기사 이름 → 지어낸 이름. 올인원 화면의 보기 글(기사 찾기 칸 · 기사스케줄 찾기 칸 · 조기 지급 칸 · 정산 찾기 칸 · 일시단가 안내)이 지어낸 이름인지 + 정산의 「명의자 바로잡기」 고정 표는 한 글자도 안 바뀌었는지(계산 자료라 손대지 않음)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let pass = 0, bad = 0; const ok = (c, m) => { if (c) pass++; else { bad++; console.log('문제 ' + m); } };
const dir = process.argv[2], rd = (f) => fs.readFileSync(path.join(dir, 'src', f), 'utf8');
const A = rd('Admin.html'), S = rd('Settle.gs');
ok(/placeholder="이름, 아이디, 연락처, 차량 \(여러 명은 콤마로: 전가람,이도래\)"/.test(A), '1 기사 찾기 칸 보기 글 = 지어낸 이름');
ok(/title="콤마로 여러 개: 계고요,수원1캠프,백업/.test(A), '2 기사스케줄 찾기 칸 보기 글 = 지어낸 이름');
ok(/여러 명은 콤마 \(예: 유가온\)"/.test(A), '3 조기 지급 칸 보기 글 = 지어낸 이름');
ok(/\(예: 산재, 보류금, ㅅㅈ, 배가나\)"/.test(A), '4 정산 찾기 칸 보기 글 = 지어낸 이름');
ok(/기사 칸도 배가나,임가온,강가람 처럼 쉼표로 여러 명/.test(A), '5 일시단가 안내 글 = 지어낸 이름');
const line = (S.split('\n').filter((l) => /^const HOLDER_FIX_S96 = /.test(l))[0] || '') + '\n';
ok(crypto.createHash('sha256').update(line).digest('hex').slice(0, 16) === '498a8e05cd924534', '6 정산 「명의자 바로잡기」 고정 표는 그대로 (계산 자료 · 바꾸지 않음)');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과 (' + pass + ')'); process.exit(bad ? 1 : 0);
