// (S429) 서버 안내 글자: 계정 분류 삭제 「"기타"(으)로 옮겼습니다」 · 노선 이관 메모 「300A(으)로 이관」 → 받침에 맞는 조사 / 세금계산서 오류 안내가 없어진 자리 「배번호 관리 → 회사 정보」를 가리킴 → 「올인원 설정 › 사업자 정보」
//  사용: node sbtest/ts429.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const fs = require('fs'), path = require('path'), rd = (f) => fs.readFileSync(path.join(process.argv[2], 'src', f), 'utf8');
let j = {}; try { j = s.J("['\"기타\"', '서울', '300A', '군포1', '강서2', '본사3', '금융', '사이트', '212AB', 'GL'].map(function (w) { return josaRo_(w); })"); } catch (e) { j = [String(e.message)]; }
ok(JSON.stringify(j) === JSON.stringify(['"기타"로', '서울로', '300A로', '군포1로', '강서2로', '본사3으로', '금융으로', '사이트로', '212AB로', 'GL로']), '으로/로 — ' + JSON.stringify(j));
const code = rd('Code.gs'), tax = rd('Tax.gs');
ok(!/\(으\)로/.test(code), '서버 안내 글에 「(으)로」가 남아 있지 않음');
ok(/josaRo_\('"' \+ to \+ '"'\) \+ ' 옮겼습니다\.'/.test(code) && /josaRo_\(c\.toRoute\) \+ ' 이관'/.test(code), '분류 삭제 안내 · 노선 이관 메모가 조사 도우미를 씀');
ok(!/배번호 관리 → 회사 정보/.test(tax) && /\(올인원 설정 › 사업자 정보\)/.test(tax), '세금계산서 안내가 지금 있는 자리(올인원 설정 › 사업자 정보)를 가리킴');
ok.end();
