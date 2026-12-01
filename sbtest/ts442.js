// (S442) 어드민 업로드 표: 엑셀을 받거나 표를 복사하면 뜨는 안내(받은 줄 수 · 기간 · 「퇴사자 아이디 포함 …」 경고 / 복사한 줄 수)를
//  올린 기록 안내(S421)가 서버 답이 오자마자 덮어씀 → 퇴사자 경고가 1초도 안 돼 사라지고, 복사 줄 수는 출근 줄 수로 바뀌어 보임
//  → 앞 안내를 그대로 두고 그 뒤에 기록 안내를 붙임
//  사용: node sbtest/ts442.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const src = D.fnSrc(A, '  function upMark(how, tab');
(async () => {
  const toasts = [];
  const rowsAll = [['2026-12-06', '', '군포1', '', 'a1', '출근', 'D1', '212A', '', '', '기사A'], ['2026-12-06', '', '군포1', '', 'b1', '휴무', '', '', '', '', '기사B'], ['2026-12-07', '', '군포1', '', 'c1', '출근', 'D1', '213A', '', '', '기사C']];
  const base = { upWk: () => 0, upRes: { dates: Array.from({ length: 7 }, (_, i) => '2026-12-0' + (6 + i > 9 ? 9 : 6 + i)), target: '2026-12-06' }, upRows: () => rowsAll, api: () => Promise.resolve({ ok: true }), upDiffSet: () => {}, UPSD: {}, cpMd: (d) => String(d).slice(5).replace('-', '/'), toast: (m) => toasts.push(m) };
  D.run(src + '; scope.upMark = upMark;', base);
  const warn = '받았습니다: 표와 같은 3줄 (1206~1212) · 퇴사자 아이디 포함: 기사C — 쿠팡 벤더에 아이디가 남아 있어야 올라갑니다';
  base.UPSD.said = warn; base.upMark('엑셀', 'w1'); await D.tick(20);
  ok(toasts.length === 1 && toasts[0].indexOf(warn) === 0, '1 엑셀: 기록 안내가 떠도 앞 안내(줄 수 · 기간 · 퇴사자 아이디 경고)가 그대로 앞에 남음 — ' + String(toasts[0]).slice(0, 70));
  ok(/ · 12\/06 ~ 12\/0\d 표를 올린 기록으로 남겼습니다\./.test(toasts[0]), '2 그 뒤에 기록된 기간 안내');
  toasts.length = 0;
  base.UPSD.said = '3줄을 복사했습니다 (쿠팡 업로드 양식 · 머리글 포함). 엑셀에 붙여넣으세요.'; base.upMark('표 복사', 'w1'); await D.tick(20);
  ok(/^3줄을 복사했습니다 \(쿠팡 업로드 양식 · 머리글 포함\)\. 엑셀에 붙여넣으세요 · /.test(toasts[0]) && !/2줄을 복사/.test(toasts[0]), '3 복사: 실제 복사한 줄 수(3)가 그대로 — 출근 줄 수(2)로 바뀌지 않음 — ' + String(toasts[0]).slice(0, 60));
  toasts.length = 0; base.upMark('엑셀', 'w1'); await D.tick(20);
  ok(/^엑셀을 받았습니다 · /.test(toasts[0]), '4 앞 안내를 안 넘기면 예전 글 그대로 (넘긴 글은 한 번 쓰고 비움)');
  // 부르는 두 곳이 앞 안내를 넘기는지
  ok(/UPSD\.said = '받았습니다: 표와 같은 ' \+ src\.length[^\n]*\n\s*toast\(UPSD\.said\);\n\s*upMark\('엑셀', upTab\)/.test(A), '5 엑셀 받기: 안내를 띄우고 그 글을 넘겨 둠');
  ok(/toast\(said\); UPSD\.said = wk \? said : ''; \/\* \(S442\) \*\/ if \(wk\) upMark\('표 복사', tab0\)/.test(A), '6 표 복사: 같은 방식');
  ok.end();
})();
