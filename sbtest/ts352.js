// (S352) 기사앱 게시글: 목록은 「💬 3」인데 글 안 제목은 「댓글 2」(가려진 댓글을 뺌) · 아래에는 「가려진 댓글입니다」까지 3줄 → 제목도 보이는 줄 수와 같게
//  사용: node sbtest/ts352.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const I = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const m = /<h3>댓글 ' \+ (.*?) \+ '<\/h3>/.exec(I);
ok(!!m, '1 댓글 제목 줄 있음');
const cms = [{ id: 1 }, { id: 2, hidden: true }, { id: 3, hidden: true, mine: true }];
const n = m ? new Function('cms', 'return ' + m[1])(cms) : -1;
ok(n === 3, '2 가려진 댓글도 줄로 보이므로 제목 수 = 줄 수 = 목록의 수 (' + n + ')');
ok(/🙈 신고로 가려진 댓글입니다\./.test(I), '3 가려진 댓글은 여전히 줄로 그림');
console.log(bad ? '실패 ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
