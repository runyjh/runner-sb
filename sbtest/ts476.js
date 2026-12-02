// (S476) 기사앱 내 정보 수정의 「계산서 이메일」 칸: 입력 칸 꾸밈 규칙(높이 48 · 테두리 · 둥근 모서리)에 type=email 이 빠져 있어
//  그 칸만 브라우저 기본 모양(작고 좁은 상자)으로 보이던 것 → 기사앱에서 쓰는 글자 입력 칸 종류는 모두 꾸밈 규칙에 들어 있어야 함
//  사용: node sbtest/ts476.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Index.html');
const css = A.slice(A.indexOf('<style'), A.indexOf('</style>'));
const styled = new Set(); (css.match(/input\[type=([a-z]+)\]/g) || []).forEach((x) => styled.add(/=([a-z]+)/.exec(x)[1]));
const used = new Set();
(A.match(/<input[^>]*\stype="([a-z]+)"/g) || []).forEach((x) => used.add(/type="([a-z]+)"/.exec(x)[1]));
(A.match(/\btype: '([a-z]+)'/g) || []).forEach((x) => { const t = /'([a-z]+)'/.exec(x)[1]; if (['text', 'tel', 'date', 'email', 'number', 'password', 'time', 'search', 'url'].includes(t)) used.add(t); });
const skip = ['checkbox', 'radio', 'file', 'hidden', 'button', 'submit', 'range', 'color'];
const miss = [...used].filter((t) => !skip.includes(t) && !styled.has(t));
ok(used.has('email'), '0 내 정보 수정에 type=email 칸이 있음');
ok(miss.length === 0, '1 기사앱의 글자 입력 칸 종류는 모두 꾸밈 규칙에 있음 — 빠진 것: ' + miss.join(','));
const base = (/\n {2}input\[type=text\][^{\n]*\{/.exec(css) || [''])[0];
ok(/input\[type=email\]/.test(base) && /input\[type=tel\]/.test(base), '2 email 칸이 다른 칸과 같은 기본 규칙(높이 · 테두리)에 있음');
ok.end();
