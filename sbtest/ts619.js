// (S619) 올인원 「같은 근무자로 연결」 창(#wlModal): 옮기는 칸 · 겹치는 날이 있으면 작은 폰(360×640)에서 창이 716px(큰 글씨 150% 는 1,040px) → 제목과 [닫기][아니오][연결] 단추가 화면 밖 · 굴릴 수 없음
//  → S611 · S612 와 같은 식으로 창 높이를 화면 안으로 묶고 창 안에서 굴림
//  사용: node sbtest/ts619.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2] || '/home/claude/runner-allinone', 'Admin.html');
const css = ad.slice(0, ad.indexOf('</style>'));
const ruleFor = (id) => { const re = /\n\s*([^{}\n]+)\{([^}]*)\}/g; let m, out = ''; while ((m = re.exec(css))) { if (m[1].split(',').some((s) => s.trim() === id + ' > .m-box')) out += m[2]; } return out; };
const r = ruleFor('#wlModal');
ok(/max-height:\s*92vh/.test(r), '1 #wlModal 창 높이를 화면 안으로 묶음');
ok(/100dvh/.test(r), '2 주소 줄이 있는 휴대폰 브라우저 높이(dvh)도 함께');
ok(/overflow-y:\s*auto/.test(r), '3 넘치면 창 안에서 굴림');
ok(/<div class="modal hidden" id="wlModal">\s*<div class="m-box"/.test(ad), '4 창 상자가 바로 아래 자식');
['#ceModal', '#campModal', '#stFcModal', '#uaModal', '#rxModal'].forEach((id, i) => ok(/max-height:\s*92vh/.test(ruleFor(id)), (5 + i) + ' ' + id + ' S611 · S612 규칙 그대로'));
ok.end();
