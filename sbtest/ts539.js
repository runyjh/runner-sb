// S539: 기사앱 「중요 공지」 창 — 창 제목용 꾸밈(.ntpop b: 한 줄 차지 · 18px · 위아래 여백)이 본문의 굵은 글자(**굵게** → <b>)에도 걸려
//   굵게 쓴 낱말이 문장에서 떨어져 따로 큰 줄로 보이던 것 (공지 목록 · 쓰기 미리 보기에서는 문장 안에 굵게)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
ok(/\$\('#ntPopBody'\)\.innerHTML = ntRich\(/.test(idx) && /replace\(\/\\\*\\\*\(\[\^\*\\n\]\[\^\*\]\*\?\)\\\*\\\*\/g, '<b>\$1<\/b>'\)/.test(idx), '중요 공지 창 본문은 굵은 글자를 <b> 로 그림');
ok(/<b id="ntPopTitle"><\/b><div class="ntpop-body" id="ntPopBody">/.test(idx), '창 제목 · 본문 자리는 그대로');
const css = idx.slice(0, idx.indexOf('</style>'));
const title = /\n\s*\.ntpop b \{([^}]*)\}/.exec(css);
ok(title && /display:\s*block/.test(title[1]) && /font-size:\s*18px/.test(title[1]), '창 제목 꾸밈은 그대로');
const body = /\.ntpop-body b \{([^}]*)\}/.exec(css);
ok(!!body, '본문 굵은 글자 규칙이 있음');
ok(body && /display:\s*inline/.test(body[1]) && /font-size:\s*inherit/.test(body[1]) && /margin:\s*0/.test(body[1]), '본문 굵은 글자는 문장 안에 · 본문 크기 · 여백 없음');
ok(body && title && css.indexOf(body[0]) > css.indexOf(title[0]), '본문 규칙이 제목 규칙 뒤에 있어 이김');
console.log(fails ? 'FAILED ' + fails : 'ts539 ok'); process.exit(fails ? 1 : 0);
