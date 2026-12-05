// (S569) 기사앱 회원가입 「필요 서류」 칸: 글씨를 크게 쓰는 폰 · 아주 좁은 폰에서 칸 높이(4:3)가 글보다 낮아
//   「＋」 위와 「사진 올리기」 아래가 잘림 → 글이 길면 칸이 아래로 늘어남 (너비는 그대로)
//  사용: node sbtest/ts569.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const rules = [...X.matchAll(/(?:^|[\s}])\.doc \{([^}]*)\}/g)].map((m) => m[1]);
const last = (k) => { let v = ''; rules.forEach((r) => { const m = r.match(new RegExp('(?:^|;|\\s)' + k + ':\\s*([^;]+)')); if (m) v = m[1].trim(); }); return v; };
ok(rules.length >= 2, '0 서류 칸 규칙을 찾음');
ok(last('overflow') === 'clip', '1 넘친 글을 자르되 칸은 글 높이만큼 늘어남 (overflow: clip)');
ok(/overflow: hidden/.test(rules[0]), '2 옛 브라우저용 hidden 은 앞에 그대로');
ok(last('min-width') === '0', '3 칸 너비는 안 늘어남');
ok(/aspect-ratio: 4 \/ 3/.test(rules[0]), '4 보통 글씨의 4:3 모양 그대로');
ok(/\.docs \{ grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\); \}/.test(X), '5 두 칸 너비는 늘 반반');
ok.end();
