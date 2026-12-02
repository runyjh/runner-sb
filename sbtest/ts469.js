// (S469) 기사앱 · 올인원: 서버가 준 사진 「종류 글자」를 escape 없이 <img src="data:종류;base64,…"> 에 붙임 (노선 메모 사진 · 캠프 사진 · 공지 사진)
//  → 종류 글자에 따옴표가 섞여 저장돼 있으면 사진을 연 기사 화면에 글자가 끼어듦 (S467 이 올릴 때 막고, 여기서는 보여 줄 때도 막음 · 품앗이 · 게시판 첨부는 이미 escH)
//  사용: node sbtest/ts469.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const rd = (f) => fs.readFileSync(path.join(process.argv[2], 'src', f), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const ix = rd('Index.html'), ad = rd('Admin.html');
const ln = ix.split('\n').filter((l) => /^\s*const imgMime = /.test(l))[0] || '';
let f = null; try { f = new Function(ln + '; return imgMime;')(); } catch (e) { f = null; }
ok(typeof f === 'function', '기사앱: 사진 종류 글자를 거르는 함수가 있음');
if (f) {
  ok(f('image/jpeg') === 'image/jpeg' && f('image/png') === 'image/png' && f('image/webp') === 'image/webp', '보통 사진 종류는 그대로');
  ['image/x" onerror="alert(1)', 'image/x\' onerror=\'1', 'text/html', '', null, undefined, 'image/a b', 'image/x><script>'].forEach((m) => ok(f(m) === 'image/jpeg', '이상한 종류 글자는 image/jpeg 로 — ' + JSON.stringify(m)));
}
const raw = (s) => s.split('\n').filter((l) => /'data:' \+ [A-Za-z_.]*mime \+/.test(l));
ok(raw(ix).length === 0, '기사앱: 종류 글자를 그대로 붙이는 줄이 없음 (남은 줄 ' + raw(ix).length + ')');
ok((ix.match(/'data:' \+ imgMime\((x|r)\.mime\) \+ ';base64,'/g) || []).length === 6, '기사앱: 여섯 군데가 거른 글자를 씀');
ok((ix.match(/src="data:' \+ escH\(r\.mime\)/g) || []).length === 2, '기사앱: 품앗이 · 게시판 첨부는 예전처럼 escH');
ok(raw(ad).length === 0, '올인원: 공지 사진 미리보기도 종류 글자를 그대로 붙이지 않음');
const al = ad.split('\n').filter((l) => l.indexOf("api('adm_ntPhoto', n.id, p.i)") >= 0)[0] || '';
const m = /p\.preview = 'data:' \+ \((\/[^ ]+\/i)\.test\(String\(r\.mime \|\| ''\)\) \? r\.mime : 'image\/jpeg'\)/.exec(al);
ok(!!m && new Function('return ' + m[1])().test('image/jpeg') && !new Function('return ' + m[1])().test('image/x" onerror="1'), '올인원: 공지 사진 줄의 검사');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과'); process.exit(bad ? 1 : 0);
