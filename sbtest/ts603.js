// (S603) 올인원 배번호 신청서 창 「개인정보 제3자 제공 선택 동의 (자동차 회사·보험 안내)」: 선택 묶음(.radios — 가로로 늘어놓고 12px 띄움 · 줄 넘김)의
//   label 안에 글이 「개인정보 제3자 제공」 · 「선택」 · 「동의 (…)」 세 조각으로 따로 놓여, 낱말 사이가 12px 씩 벌어지고
//   휴대폰에서는 셋째 조각만 다음 줄 맨 왼쪽(체크 칸 아래)으로 떨어짐 → 글 전체를 한 덩어리로 묶어 한 문장으로 이어지게
//  사용: node sbtest/ts603.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Admin.html');
const i = X.indexOf('data-b="optConsent"'); const seg = X.slice(i, X.indexOf('</label>', i));
ok(i > 0 && /<label class="radios" style="min-height:0"><input type="checkbox" data-b="optConsent"/.test(X), '0 체크 칸 자리 · 이름은 그대로');
ok(/> <span style="flex:1;min-width:0">개인정보 제3자 제공 <b>선택<\/b> 동의 \(자동차 회사·보험 안내\)<\/span>$/.test(seg), '1 글 전체가 한 덩어리 · 체크 칸 옆에서 남는 자리만큼 차지하고 그 안에서 줄 바뀜');
ok(!/'> 개인정보 제3자 제공 <b>/.test(seg), '2 label 바로 아래에 글 조각이 따로 놓이지 않음');
ok(seg.includes('개인정보 제3자 제공 <b>선택</b> 동의 (자동차 회사·보험 안내)'), '3 글자는 한 자도 안 바뀜');
const rd = /\n\s*\.radios \{([^}]*)\}/.exec(X);
ok(!!rd && /display:\s*flex/.test(rd[1]) && /flex-wrap:\s*wrap/.test(rd[1]), '4 선택 묶음 규칙은 그대로 (다른 고르기 칸 모양 안 바뀜)');
ok.end();
