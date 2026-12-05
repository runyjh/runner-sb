// S594: 올인원 찾기 칸 — 한글을 치면 글자 조합 중(isComposing)의 input 은 건너뛰고, 조합이 끝났을 때(compositionend) 한 번 더 그려야 한다.
//   세금계산서 발행 체크(#evQ · #eyQ) · 산재/고용(#irQ · #iyQ) · 협상·수수료(#feQ) · 수행률(#rpQ) · SLA(#slQ)는 건너뛰기만 하고 「한 번 더」가 없어
//   한글로 찾으면 목록이 안 바뀌었다(빈칸 · 숫자를 더 쳐야 바뀜) → 위임 방식 목록(S…: #pfQ · #xpQ · #fbQ · #paQ · #bmQ)에 넣음
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const m = ad.match(/document\.addEventListener\('compositionend', \(e\) => \{\n([^\n]*)\n  \}\);/);
ok(!!m, '코드 줄: 조합이 끝나면 input 을 한 번 더 보내는 곳');
const hit = (id) => { let n = 0; const e = { target: { matches: (sel) => sel.split(',').map((x) => x.trim()).includes('#' + id), dispatchEvent: (ev) => { if (ev.type === 'input' && ev.bubbles && !ev.isComposing) n++; } } };
  new Function('e', 'Event', m ? m[1] : '')(e, function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); }); return n; };
['evQ', 'eyQ', 'irQ', 'iyQ', 'feQ', 'rpQ', 'slQ'].forEach((id) => ok(hit(id) === 1, '#' + id + ': 한글 조합이 끝나면 한 번 더 그림'));
['pfQ', 'xpQ', 'fbQ', 'paQ', 'bmQ'].forEach((id) => ok(hit(id) === 1, '#' + id + ': 예전 것 그대로'));
ok(hit('isQ') === 0 && hit('acQ') === 0, '스스로 처리하는 칸(#isQ · #acQ)은 두 번 그리지 않음');
// 조합 중 input 을 건너뛰는 찾기 칸은 모두 「한 번 더」가 있어야 한다 (새 칸이 생겨도 잡히게)
const skip = new Set(); let g; const re = /\$\('#(\w+Q\w*)'\)\.addEventListener\('input', \(e\) => \{ if \(!?e\.isComposing|if \(t\.id === '(\w+Q)'\) \{ if \(e\.isComposing|id !== '(\w+)' && id !== '(\w+)' && id !== '(\w+)'\) return;/g;
while ((g = re.exec(ad))) g.slice(1).filter(Boolean).forEach((x) => skip.add(x));
ok(skip.size >= 10, '조합 중 건너뛰는 찾기 칸을 코드에서 찾음 (' + [...skip].join(' ') + ')');
[...skip].forEach((id) => { const own = ad.includes("$('#" + id + "').addEventListener('compositionend'"); ok(own ? hit(id) === 0 : hit(id) === 1, '#' + id + ': 조합이 끝났을 때 그리는 길이 하나 있음'); });
ok.end();
