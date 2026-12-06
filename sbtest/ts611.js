// (S611) 올인원: 화면보다 긴 창(기사스케줄 칸 입력 창 · 캠프 추가/수정 · 세무자료 내보내기 · 노선 수정 · 노선 이관)은 높이 제한이 없어, 가운데 맞춤인 채 위 · 아래가 화면 밖으로 나가고 굴릴 수도 없었음
//  (360×740 폰에서 칸 입력 창 「미입차」: 창 1,051px → 제목 · 상태 단추가 화면 위 156px 밖 / 1366×650 노트북에서 캠프 추가 창 858px → 캠프명 칸과 [저장]이 화면 밖 / 360×640 폰에서 노선 수정 859px · 노선 이관 761px)
//  → 다른 창들(이슈 · 계정 · 공지 …)처럼 창 높이를 화면 안으로 묶고 창 안에서 굴림. 칸 입력 창의 [닫기][저장] 줄은 원래부터 「굴리는 창 아래에 붙는」 모양(sticky · bottom −20px = 창 안쪽 여백)이라 그대로 맞음
//  사용: node sbtest/ts611.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const ad = F.read(process.argv[2], 'Admin.html');
const css = ad.slice(0, ad.indexOf('</style>'));
const ruleFor = (id) => { const re = /\n\s*([^{}\n]+)\{([^}]*)\}/g; let m, out = ''; while ((m = re.exec(css))) { if (m[1].split(',').some((s) => s.trim() === id + ' > .m-box')) out += m[2]; } return out; };
['#ceModal', '#campModal', '#tpModal', '#routeModal', '#rcModal'].forEach((id, i) => {
  const r = ruleFor(id);
  ok(/max-height:\s*92vh/.test(r), (i * 2 + 1) + ' ' + id + ' 창 높이를 화면 안으로 묶음 (' + r.trim().slice(0, 60) + ')');
  ok(/overflow-y:\s*auto/.test(r), (i * 2 + 2) + ' ' + id + ' 넘치면 창 안에서 굴림');
});
ok(/#ceBody \.m-actions \{ position: sticky; bottom: -20px;/.test(css), '11 칸 입력 창 [닫기][저장] 줄은 그대로(굴리는 창 아래에 붙음)');
ok(/\n\s*\.modal \{ position: fixed; inset: 0;[^}]*align-items: center;/.test(css) && /\n\s*\.m-box \{ background: #fff; border-radius: 14px; width: min\(420px, 100%\); padding: 20px; \}/.test(css), '12 다른 창의 바탕 규칙은 안 건드림');
['ceModal', 'campModal', 'tpModal', 'routeModal', 'rcModal'].forEach((id, i) => ok(new RegExp('<div class="modal hidden" id="' + id + '">\\s*<(div|form) class="m-box"').test(ad), (13 + i) + ' ' + id + ' 의 창 상자가 바로 아래 자식'));
ok.end();
