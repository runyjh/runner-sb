// (S342) 올인원 확인 창 글자: 「○○을(를)」 → 받침에 맞는 조사 (일괄 바꾸기 · 서류 바꾸기 · 노선 삭제 · 게시판 메뉴 삭제) — S331 의 조사 도우미를 같이 씀
//  사용: node sbtest/ts342.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(!/을\(를\)/.test(A), '1 올인원 화면에 「을(를)」 없음');
const m = A.match(/function cutEul\(w\) \{[\s\S]*?\n  \}/); ok(!!m, '2 조사 도우미 있음');
const cutEul = m ? new Function(m[0] + '; return cutEul;')() : () => '';
ok(cutEul('527A') === '527A를' && cutEul('차량등록증') === '차량등록증을' && cutEul('신분증, 통장 사본') === '신분증, 통장 사본을' && cutEul('자유게시판') === '자유게시판을', '3 노선 · 서류 · 게시판 이름 뒤 조사');
ok(/cutEul\(r0\.code\) \+ ' 삭제할까요\?/.test(A) && /cutEul\(DOCS\[kind\]\)/.test(A) && /cutEul\(rep\.join\(', '\)\)/.test(A) && /cutEul\(BK_LABEL\[k\]\)/.test(A) && /cutEul\(b\.dataset\.k\)/.test(A), '4 다섯 곳 모두 도우미를 씀');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
