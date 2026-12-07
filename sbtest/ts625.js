// ts625: 기사앱 상태 — 앱을 7일 넘게 안 열고 브라우저로 더 최근에 연 기사는 기기를 최근 것으로, 「지금 브라우저로 씀」 · 「브라우저 오늘」 표시
const fs = require('fs'), path = require('path');
const root = process.argv[2] || '/home/claude/runner-allinone';
const s = fs.readFileSync(path.join(root, 'src/Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const i = s.indexOf("} else if (TAB === 'app') {"), j = s.indexOf("const ST = new Map(drv.map", i);
ok(i > 0 && j > i, 'stOf 찾음');
const src = s.slice(i, j);
const m = src.match(/const stOf = \(x\) => \{[\s\S]*?o \}; \};/);
ok(!!m, 'stOf 본문');
const nowS = Date.UTC(2026, 11, 7, 5, 30), DAY = 86400000;
const AS = { a: { s: 'web', app: { at: nowS - 8 * DAY, dev: '안드로이드 크롬' }, web: { at: nowS - 3600000, dev: '안드로이드 삼성인터넷' } },
  b: { s: 'app', app: { at: nowS - 3600000, dev: '안드로이드 크롬' }, web: { at: nowS - 5 * DAY, dev: 'PC 크롬' } } };
const f = new Function('AS', 'opens', 'act', 'nowS', 'DAY', m[0] + ' return stOf;')(AS, new Map(), {}, nowS, DAY);
const A = f({ id: 'a' }), B = f({ id: 'b' });
ok(A.k === 'old', '상태는 그대로 삭제했을 수 있음');
ok(A.dev === '안드로이드 삼성인터넷', '기기는 최근에 쓴 것: ' + A.dev);
ok(A.wNew === true && B.wNew === false, '브라우저가 더 최근인지');
ok(B.dev === '안드로이드 크롬', '앱이 더 최근이면 앱 기기');
ok(/t\.k === 'old' && t\.wNew \? '<small>지금 브라우저로 씀<\/small>'/.test(s), '설치 칸 안내');
ok(/t\.wNew \? '<small>브라우저 ' \+ esc\(dago\(t\.web\.at\)\)/.test(s), '마지막 앱 사용 칸에 브라우저 날짜');
if (bad) { console.log('FAILS', bad); process.exit(1); } console.log('ALL OK');
