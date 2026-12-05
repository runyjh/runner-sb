// S593: 올인원 품앗이 관리 — 찾기 칸에 말을 넣어 한 건도 안 나올 때 안내가 「이 기간에 품앗이 일감이 없습니다.」(일감이 아예 없는 것처럼 읽힘)
//   → 찾는 말이 있으면 「이 기간에 "말"에 맞는 품앗이 일감이 없습니다.」 · 찾는 말이 없을 때 글은 그대로
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const m = ad.match(/\n( {4}const em = \$\('#paEmpty'\);[^\n]*)\n/);
ok(!!m, '코드 줄: 빈 목록 안내');
const run = (q, status, n) => { const D = F.dom(); D.$('#paQ').value = q; new Function('$', 'PA', 'list', m ? m[1] : '')(D.$, { status }, new Array(n).fill(1)); return { t: D.$('#paEmpty').textContent, hid: D.$('#paEmpty')._cls.has('hidden') }; };
let r = run('', '전체', 0);
ok(r.t === '이 기간에 품앗이 일감이 없습니다.' && !r.hid, '찾는 말 없음 · 전체: 글 그대로');
r = run('', '모집 중', 0);
ok(r.t === '이 기간에 모집 중 품앗이 일감이 없습니다.', '찾는 말 없음 · 상태 탭: 글 그대로');
r = run('  없는말 ', '전체', 0);
ok(r.t === '이 기간에 "없는말"에 맞는 품앗이 일감이 없습니다.' && !r.hid, '찾는 말 있음: 그 말에 맞는 일감이 없다고 알림');
r = run('200AB', '모집 중', 0);
ok(r.t === '이 기간에 "200AB"에 맞는 모집 중 품앗이 일감이 없습니다.', '찾는 말 + 상태 탭');
r = run('200AB', '전체', 2);
ok(r.hid, '줄이 있으면 안내를 숨김');
ok.end();
