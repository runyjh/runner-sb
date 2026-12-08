// S632 기사앱 마이페이지 배번호 진행현황: 카드가 실제로 그려짐 (예전: 기사앱에 없는 이름 esc 를 불러 오류 → 아무것도 안 보임)
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone'), 'src', 'Index.html'), 'utf8');
const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) process.exitCode = 1; };
const fnSrc = (sig) => { const s = ix.indexOf(sig); let d = 0, e = ix.indexOf('{', s + sig.length - 1); for (; e < ix.length; e++) { if (ix[e] === '{') d++; else if (ix[e] === '}') { d--; if (!d) break; } } return ix.slice(s, e + 1); };
const src = fnSrc('function bibProgPaint() {');
// 이 함수가 부르는 이름이 기사앱에 정말 있는지 (화면 전체에서 선언을 찾음)
const used = [...new Set([...src.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)\(/g)].map((m) => m[1]))].filter((n) => !['function', 'bibProgPaint', 'map', 'join', 'if', '$'].includes(n));
const missing = used.filter((n) => !new RegExp('(const|let|var|function)\\s+' + n.replace('$', '\\$') + '\\b').test(ix));
ok(missing.length === 0, '1 부르는 함수가 모두 기사앱에 있음 ' + (missing.length ? '(없는 것: ' + missing.join(', ') + ')' : ''));
// 기사앱의 진짜 escH 로 돌려 봄
const escH = new Function('return ' + ix.match(/const escH = (\(v\) => [^\n]*?\}\[c\]\)\));/)[1])();
const box = { innerHTML: '' };
let err = '';
try { new Function('$', 'store', 'TOKEN', 'BIBA', 'escH', src + '; bibProgPaint();')((q) => (q === '#myBib' ? box : null), { get: () => 'T' }, 'T', { prog: [{ id: 'B1', kind: '신규', stage: '허가 대기', steps: [{ t: '신청서 <작성>', d: '11/22', s: 'done' }, { t: '허가', d: '', s: 'cur' }], todo: '허가를 기다리는 중입니다.', cp: { stage: '관청미방문', at: '12/4' }, act: true }] }, escH); } catch (e) { err = String(e); }
ok(!err && /배번호 진행현황/.test(box.innerHTML) && /허가 대기/.test(box.innerHTML) && /신청서 &lt;작성&gt;/.test(box.innerHTML) && /쿠팡 확인 \(12\/4 기준\): 관청미방문/.test(box.innerHTML) && /data-bibgo="B1"/.test(box.innerHTML), '2 카드가 그려짐 (단계 · 지금 할 일 · 쿠팡 확인 · 서류 올리기) ' + err);
