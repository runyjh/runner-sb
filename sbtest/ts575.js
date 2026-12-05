// (S575) 기사앱 내 캠프 그날 제목: 글씨를 크게 쓰는 폰(130%~)에서 「PDD」 이름표가 눌려 「PD / D」 두 줄로 끊김
//   → 이름표는 줄지 않고 한 줄
//  사용: node sbtest/ts575.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
ok(/\.wk h3 \{ margin: 0 0 8px; font-size: 15px; display: flex; justify-content: space-between; align-items: center; \}/.test(X), '0 제목 줄 규칙은 그대로');
ok(/<em class="pddt" style="[^"]*">PDD<\/em>/.test(X), '0b 그날 제목에 PDD 이름표가 있음');
const m = X.match(/\n {2}\.wk h3 em\.pddt \{([^}]*)\}/);
ok(!!m && /flex:\s*none/.test(m[1]) && /white-space:\s*nowrap/.test(m[1]), '1 PDD 이름표는 줄지 않고 한 줄');
ok.end();
