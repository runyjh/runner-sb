// (S565) 기사앱 품앗이 확인의 안쪽 칸(맡긴 일감 · 받은 일감 · 지난 품앗이): 글씨를 크게 쓰는 폰에서
//   세 칸이 줄어들지 못해 「지난 품앗이」가 화면 오른쪽 밖으로 나가고 화면이 옆으로 밀림 → 자리가 모자라면 두 줄로
//  사용: node sbtest/ts565.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const all = [...X.matchAll(/#pmmSeg button \{([^}]*)\}/g)].map((m) => m[1]).join(';');
ok(/font-size:\s*13\.5px/.test(all), '0 안쪽 칸 규칙을 찾음 (글자 크기 그대로)');
ok(/min-width:\s*0/.test(all), '1 칸이 화면 너비 안으로 줄어듦');
ok(/white-space:\s*normal/.test(all) && /word-break:\s*keep-all/.test(all), '2 자리가 모자라면 낱말 사이에서 줄을 바꿈');
ok(!/line-height/.test(all), '3 보통 글씨의 칸 높이는 그대로');
ok.end();
