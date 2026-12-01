// (S450) 정산관리 표 편집기 줄 수 옆 안내 「정산 DB "stl_adjust" 탭에서도 직접 고칠 수 있습니다」 — 수파베이스판에는 직접 고칠 시트 탭이 없고 내부 표 이름이 그대로 보임 → 뺌
//  사용: node sbtest/ts450.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const vis = A.split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
ok(!/탭에서도 직접 고칠 수 있습니다/.test(vis), '1 화면 글에 「탭에서도 직접 고칠 수 있습니다」가 없음');
ok(!/정산 DB "stl_/.test(vis), '2 내부 표 이름(stl_…)이 안내 글에 안 나옴');
ok(/id="edCnt">' \+ scope \+ rows\.length \+ '줄<\/span>/.test(A), '3 줄 수 글은 그대로 (「2026년 11월 정산 · 2줄」)');
ok.end();
