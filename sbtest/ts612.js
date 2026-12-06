// (S612) 올인원: S611 과 같은 모양의 긴 창 셋 — 자료가 있어야 길어지는 창이라 S611 때 못 잰 것
//  · 이달 예상(#stFcModal): 1366×650 노트북에서 창 898px → 맨 위 기간 줄과 합계 넉 칸(매출 · 계산서 합계 · 이익 · 건수) · 아래 설명 · [닫기]가 화면 밖(굴릴 수 없음) / 360×740 폰 1,414px
//  · 노선 미입차 확정(#rxModal): 360×640 폰에서 668px(제목이 화면 밖) · 큰 글씨 130% 에서는 854px → [확정] 단추가 화면 밖
//  · 담당 없음 노선 배정(#uaModal): 360×640 폰 · 큰 글씨에서 710px → 제목과 [저장] 끝이 화면 밖
//  → 창 높이를 화면 안으로 묶고 창 안에서 굴림. 이달 예상의 제목 줄(sticky · top 0)은 굴리는 창의 안쪽 여백만큼 올려 붙임
//  사용: node sbtest/ts612.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
const css = ad.slice(0, ad.indexOf('</style>'));
const ruleFor = (id) => { const re = /\n\s*([^{}\n]+)\{([^}]*)\}/g; let m, out = ''; while ((m = re.exec(css))) { if (m[1].split(',').some((s) => s.trim() === id + ' > .m-box')) out += m[2]; } return out; };
['#stFcModal', '#uaModal', '#rxModal'].forEach((id, i) => {
  const r = ruleFor(id);
  ok(/max-height:\s*92vh/.test(r), (i * 2 + 1) + ' ' + id + ' 창 높이를 화면 안으로 묶음 (' + r.trim().slice(0, 60) + ')');
  ok(/overflow-y:\s*auto/.test(r), (i * 2 + 2) + ' ' + id + ' 넘치면 창 안에서 굴림');
});
ok(/\n\s*#stFcModal \.m-top \{ top: -20px !important; \}/.test(css), '7 이달 예상 제목 줄: 굴리는 창 맨 위에 붙음(안쪽 여백 20px 만큼 올림 — 틈으로 내용이 비치지 않게)');
ok(/<div class="m-top" style="position:sticky;top:0;z-index:3;background:var\(--card,#fff\)"><b id="stFcTitle"/.test(ad), '8 이달 예상 제목 줄의 옛 줄은 그대로(sticky)');
['stFcModal', 'uaModal', 'rxModal'].forEach((id, i) => ok(new RegExp('<div class="modal hidden" id="' + id + '">\\s*<div class="m-box"').test(ad), (9 + i) + ' ' + id + ' 의 창 상자가 바로 아래 자식'));
ok(/\n\s*\.m-box \{ background: #fff; border-radius: 14px; width: min\(420px, 100%\); padding: 20px; \}/.test(css), '12 창 상자의 안쪽 여백은 20px 그대로(제목 줄을 올린 값과 같아야 함)');
['#ceModal', '#campModal', '#tpModal', '#routeModal', '#rcModal'].forEach((id, i) => ok(/max-height:\s*92vh/.test(ruleFor(id)), (13 + i) + ' ' + id + ' S611 규칙 그대로'));
ok.end();
