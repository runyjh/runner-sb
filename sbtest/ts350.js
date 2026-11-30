// (S350) 켜 둔 앱에서 공지 휴대폰 알림(SC-CHK)을 누르면 홈만 뜨고 공지는 새로 안 받아, 새 공지 줄 · 중요 공지 창이 안 나옴 → 공지도 바로 새로 받음
//  사용: node sbtest/ts350.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const I = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const l = I.split('\n').find((x) => x.includes("String(id) === 'SC-CHK'")) || '';
const body = l.slice(l.indexOf('{'), l.indexOf('return; }'));
const calls = [];
new Function('show', 'SEEN', 'seenFlush', 'instBoot', 'loadNotices', body.replace(/^\{/, ''))((v) => calls.push('show:' + v), {}, (f) => calls.push('flush:' + f), () => calls.push('inst'), (f) => calls.push('nt:' + f));
ok(calls.includes('show:home') && calls.includes('flush:true'), '1 홈으로 가고 확인할 것을 새로 받음 (' + calls.join(',') + ')');
ok(calls.includes('nt:true'), '2 공지도 바로 새로 받음 (30초 기억을 건너뜀)');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
