// S624 카페 모집광고: 원본 글 403/999 → 본문 단순화 + 방식 찾기 + 「외부 연결 기다림」 신호를 잡지 않음 — 정적 검사 · 브라우저 시험은 ts624-browser.js (10항목)
const fs = require('fs'), path = require('path');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const OUT = process.argv[2] || path.join(__dirname, '..');
const eng = fs.readFileSync(path.join(OUT, 'engine.js'), 'utf8'), adm = fs.readFileSync(path.join(OUT, 'admin', 'index.html'), 'utf8');
const nc = eng.slice(eng.indexOf('function ncKeys_('), eng.indexOf('function adm_ncAdDiag(') + 3000);
ok(/function ncSimple_\(html\)/.test(eng) && /replace\(\/"\/g, "'"\)/.test(eng), '1 원본 본문을 단순하게 · 큰따옴표는 작은따옴표로');
ok((nc.match(/catch \(e\) \{ ncRe_\(e\);/g) || []).length >= 7 && /function ncRe_\(e\) \{ if \(e && e\.sbExt\) throw e; \}/.test(eng), '2 외부 연결을 감싼 곳은 모두 「기다림」 신호를 그대로 넘김 (글 여러 번 올라감 방지)');
ok(/\['a', 'b', 'c', 'd'\]\.some\(/.test(eng) && /ad\.fmt = found/.test(eng), '3 방식 찾기: 처음 된 방식에서 멈추고 저장');
ok(/data-nca="diag"/.test(adm), '4 화면: [방식 찾기]');
