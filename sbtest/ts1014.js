// (S1014) 올인원 마감보고 「내 아이디에 받은 협업」: 「기사1이(가) 내 아이디로」 → 받침에 맞는 조사(이 · 가)
//  사용: node sbtest/ts1014.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ad = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const ln = ad.split('\n').find((l) => l.indexOf('const gotL = (x) =>') >= 0) || '';
ok(ln && ln.replace(/\/\*.*?\*\//g, '').indexOf('이(가)') < 0, '1 「이(가)」가 화면 글에 그대로 나오지 않음');
let gotL = null;
try { gotL = new Function('esc', 'ack', ln.trim() + ' return gotL;')((v) => String(v), () => ''); } catch (e) { console.log(String(e)); }
const t = (n) => (gotL ? gotL({ route: '200A', qty: 3, name: n }) : '');
ok(/홍길동이 내 아이디로/.test(t('홍길동')), '2 받침 있는 이름 → 「이」: ' + t('홍길동').replace(/<[^>]+>/g, ' '));
ok(/김철수가 내 아이디로/.test(t('김철수')), '3 받침 없는 이름 → 「가」');
ok(/내 아이디로/.test(t('')) && !/undefined/.test(t('')), '4 이름이 비어도 깨지지 않음');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
