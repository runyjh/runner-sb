// S551: 기사앱 「배번호」 안내 창(#bibM) — 창 제목용 꾸밈(.ntpop b: 한 줄 차지 · 18px · 위아래 여백)이 본문 문장 안의 굵은 낱말에도 걸려
//   「아래 주소로 / 등기 / 로 보내 주세요」 · 「… 제출했습니다. / 허가를 기다리는 중입니다. / 허가가 나면 …」처럼 문장이 끊기던 것 (S539 와 같은 모양 — 그때 이 창만 빠짐)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
ok(/<div class="ibox ntpop bib-m">\s*<span class="nimp">배번호<\/span><b id="bibMTitle"><\/b><div id="bibMBody"><\/div>/.test(idx), '배번호 창 제목 · 본문 자리는 그대로');
ok(/\$\('#bibMBody'\)\.innerHTML = '<p>[^']*<b>등기<\/b>로 보내 주세요\.<\/p>'/.test(idx) && /<p>[^']*<b>허가를 기다리는 중입니다\.<\/b>[^']*<\/p>/.test(idx), '본문 문장 안에 굵은 낱말이 있음 (<p> 안의 <b>)');
const css = idx.slice(0, idx.indexOf('</style>'));
const title = /\n\s*\.ntpop b \{([^}]*)\}/.exec(css);
ok(title && /display:\s*block/.test(title[1]) && /font-size:\s*18px/.test(title[1]), '창 제목 꾸밈은 그대로');
const body = /\.bib-m p b \{([^}]*)\}/.exec(css);
ok(!!body, '배번호 창 본문 굵은 글자 규칙이 있음');
ok(body && /display:\s*inline/.test(body[1]) && /font-size:\s*inherit/.test(body[1]) && /margin:\s*0/.test(body[1]), '본문 굵은 글자는 문장 안에 · 본문 크기 · 여백 없음');
ok(body && title && css.indexOf(body[0]) > css.indexOf(title[0]), '본문 규칙이 제목 규칙 뒤에 있어 이김');
// 같은 꾸밈(.ntpop)을 쓰는 창은 모두 본문이 .ntpop-body(S539) 이거나 이 창(.bib-m) · 준비 중 창(.mo-box — 본문에 굵은 글자 없음)
const pops = idx.match(/<div class="ibox ntpop[^"]*">[\s\S]*?<\/div><\/div>/g) || [];
ok(pops.length >= 7 && pops.every((h) => /class="ntpop-body"/.test(h) || /ntpop bib-m"/.test(h) || /ntpop mo-box"/.test(h)), '같은 꾸밈을 쓰는 창 ' + pops.length + '개 모두 본문 규칙이 있음 (새 창을 만들 때 빠뜨리면 걸림)');
console.log(fails ? 'FAILED ' + fails : 'ts551 ok'); process.exit(fails ? 1 : 0);
