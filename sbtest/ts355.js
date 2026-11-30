// (S355) 배번호 등기 발송 안내 알림: 우편번호를 안 넣었으면 「… 보내 주세요. () 서울…」처럼 빈 괄호가 남음 → 우편번호가 있을 때만 괄호
//  사용: node sbtest/ts355.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const B = fs.readFileSync(path.join(process.argv[2], 'src', 'BibFlow.gs'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const a = B.indexOf('const BIB_NOTI = {'), b = B.indexOf('\n};', a);
const N = new Function('str_', B.slice(a, b + 3) + '\nreturn BIB_NOTI;')((v) => String(v == null ? '' : v).trim());
const t1 = N.mail.text({ zip: '', addr: '서울특별시 강서구 1' }), t2 = N.mail.text({ zip: '07505', addr: '서울특별시 강서구 1' }), t3 = N.mail.text({ addr: '서울특별시 강서구 1' });
ok(!/\(\s*\)/.test(t1) && /보내 주세요\. 서울특별시/.test(t1), '1 우편번호가 비면 괄호 없음 (' + t1 + ')');
ok(/\(07505\) 서울특별시/.test(t2), '2 우편번호가 있으면 예전 그대로 (' + t2 + ')');
ok(!/undefined|\(\s*\)/.test(t3), '3 우편번호 칸이 없어도 깨지지 않음 (' + t3 + ')');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
