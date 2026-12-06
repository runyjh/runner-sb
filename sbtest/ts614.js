// (S614) 올인원 기사스케줄 칸 입력 창의 「기간 … 까지」 날짜 칸(#ceEnd · 너비 150px 고정):
//  글씨를 크게 쓰는 폰(130% 부터)에서 날짜 글자가 칸보다 길어져 끝 숫자(연도 · 일)가 달력 그림에 가려 잘렸음
//  → 너비가 정해진 다른 날짜 · 시간 칸(S590 · S602)과 같은 식으로 이 칸만 글자를 키우지 않음
//  사용: node sbtest/ts614.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
const css = ad.slice(0, ad.indexOf('</style>'));
const ruleFor = (sel) => { const re = /\n\s*([^{}\n]+)\{([^}]*)\}/g; let m, out = ''; while ((m = re.exec(css))) { if (m[1].split(',').some((s) => s.trim() === sel)) out += m[2]; } return out; };
const r = ruleFor('#ceEnd');
ok(/-webkit-text-size-adjust:\s*100%/.test(r), '1 #ceEnd 글자를 키우지 않음(-webkit-)');
ok(/(^|[^-])text-size-adjust:\s*100%/.test(r), '2 #ceEnd 글자를 키우지 않음(표준)');
ok(/\.ce-per input \{ width: 150px; height: 38px; \}/.test(css), '3 날짜 칸 너비는 150px 그대로(이 너비에 맞춘 것)');
ok(/<input type="date" class="inp" id="ceEnd"/.test(ad), '4 「까지」 날짜 칸은 #ceEnd');
ok(/text-size-adjust:\s*100%/.test(ruleFor('#memoDate')) && /text-size-adjust:\s*100%/.test(ruleFor('#memoTime')), '5 S590 · S602 규칙 그대로');
ok.end();
