// S626 카페 모집광고: 원본 글 가져오기 삭제 · 네이버식 편집창 · 사진은 공개 저장소(cafeimg) — 정적 검사 · 브라우저 시험은 ts626-browser.js (9항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const ts = fs.readFileSync(path.join(__dirname, 'index.ts'), 'utf8'), tpl = fs.readFileSync(path.join(__dirname, 'index.template.ts'), 'utf8');
ok(!/id="ncESrc"|id="ncEPeek"|adm_ncSrcPeek', store/.test(adm) && /const src = ''; \/\/ \(S626\)/.test(eng), '1 원본 글 가져오기 없앰 (화면 · 저장)');
ok(/id="reBar"/.test(adm) && ['bold', 'italic', 'underline', 'strikeThrough', 'fore', 'hilite', 'justifyCenter', 'insertUnorderedList', 'hr', 'quote', 'table', 'row', 'col', 'cell', 'img', 'imgurl', 'link'].every((k) => adm.indexOf('data-re="' + k + '"') >= 0 || adm.indexOf("b('" + k + "'") >= 0), '2 편집 도구: 글자 꾸미기 · 문단 · 표 · 사진 · 링크');
ok(/function ncRich_\(html\)/.test(eng) && /\(script\|style\|iframe\|object\|embed\|noscript\|template\)/.test(eng), '3 서버가 올리기 전에 허용한 태그만 남김');
ok(/const PUB_PATH = \/\^cafe\\\/\[A-Za-z0-9_-\]\{6,80\}\\\.\(jpg\|png\|gif\|webp\)\$\//.test(ts) && /signUpPub/.test(ts) && /signUpPub/.test(tpl), '4 공개 저장소는 cafe/… 그림 파일만 (서버 함수)');
ok(/object\/public\/cafeimg\//.test(adm.match(/img-src[^;"]*/)[0]), '5 화면 보안: 공개 저장소 cafeimg 그림만 더 엶');
