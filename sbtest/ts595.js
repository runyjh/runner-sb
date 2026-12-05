// S595: 올인원 찾기 칸(기사 · 기사스케줄 · 홈 · 세금계산서 · 계정 · 배번호 = onSearch / 이슈 · 발행 체크 · 산재/고용 = 바로 그리는 칸)
//   한글 조합 중 입력을 모두 건너뛰어, 「기사」를 치면 「기」가 끝난 때에만 찾고 그때 칸 값은 「기ㅅ」 → 「"기ㅅ" 에 맞는 기사가 없습니다」에서 멈췄다
//   (빈칸 · Enter 를 눌러 조합을 끝내야 맞게 됨 · 휴대폰 자판은 낱말 전체가 조합이라 다 칠 때까지 안 찾음)
//   → 조합 중에도 글자 하나가 다 된 때마다 찾고, 낱자(ㅅ · ㅏ)로 끝난 동안만 기다린다
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const mid = (ad.match(/\n  (const imeMid = [^\n]*)\n/) || [])[1] || '';
const fn = F.fnSrc(ad, 'function onSearch(el, fn) {');
ok(!!fn, '코드: onSearch');
const mk = () => { const ls = {}; let tm = null; const el = { value: '', addEventListener: (n, f) => { ls[n] = f; } }; const seen = [];
  new Function('el', 'fn', 'setTimeout', 'clearTimeout', mid + '\n' + fn + '\nonSearch(el, fn);')(el, () => seen.push(el.value), (f) => { tm = f; return 1; }, () => { tm = null; });
  const tick = () => { const f = tm; tm = null; if (f) f(); };
  return { el, seen, tick, start: () => ls.compositionstart && ls.compositionstart({}), end: () => ls.compositionend && ls.compositionend({}), inp: (v, c) => { el.value = v; ls.input({ isComposing: !!c, target: el }); } }; };
// 「기사」: ㄱ → 기 → (기 끝 · ㅅ 시작) → 사 (마지막 글자는 조합 중으로 남음)
let s = mk();
s.start(); s.inp('ㄱ', 1); s.tick(); s.inp('기', 1); s.tick(); s.end(); s.start(); s.inp('기ㅅ', 1); s.tick(); s.inp('기사', 1); s.tick();
ok(s.seen[s.seen.length - 1] === '기사', '「기사」를 다 치면 「기사」로 찾은 상태 (지금: ' + JSON.stringify(s.seen) + ')');
ok(!s.seen.includes('기ㅅ') && !s.seen.includes('ㄱ'), '낱자로 끝난 동안(ㄱ · 기ㅅ)은 찾지 않음 — 「"기ㅅ" 에 맞는 기사가 없습니다」가 안 뜸');
ok(s.seen.includes('기'), '글자 하나가 다 되면(기) 조합 중에도 찾음');
// 조합이 끝나면(빈칸 · Enter · 다른 곳 누름) 낱자로 끝나도 찾음
s = mk(); s.start(); s.inp('ㄱ', 1); s.tick(); s.end(); s.tick();
ok(s.seen.join() === 'ㄱ', '조합이 끝나면 낱자만 있어도 그대로 찾음');
// 영어 · 숫자(조합 아님) · 휴대폰 자판(영어도 조합)
s = mk(); s.inp('d', 0); s.tick(); s.inp('d1', 0); s.tick();
ok(s.seen.join() === 'd,d1', '영어 · 숫자는 치는 대로');
s = mk(); s.start(); s.inp('2', 1); s.tick(); s.inp('20', 1); s.tick(); s.inp('200', 1); s.tick();
ok(s.seen.join() === '2,20,200', '휴대폰 자판(모든 글자가 조합)에서도 치는 대로');
// 빨리 치면 한 번만 (80ms 묶음은 그대로)
s = mk(); s.inp('a', 0); s.inp('ab', 0); s.inp('abc', 0); s.tick();
ok(s.seen.join() === 'abc', '빨리 치면 마지막 값으로 한 번만');
// 바로 그리는 칸 다섯: 조합 중이라도 글자가 다 됐으면 그림
[['evQ', 'renderEinv'], ['eyQ', 'renderEinvYear'], ['irQ', 'renderInsRep'], ['iyQ', 'renderInsYear'], ['isQ', 'renderIssue']].forEach(([id, r]) => {
  const m = ad.match(new RegExp("\\$\\('#" + id + "'\\)\\.addEventListener\\('input', (\\(e\\) => \\{[^\\n]*?\\})\\);"));
  let n = 0; const h = m ? new Function(r, mid + '\nreturn ' + m[1] + ';')(() => { n++; }) : () => {};
  h({ isComposing: true, target: { value: '홍길ㄷ' } }); const a = n; h({ isComposing: true, target: { value: '홍길동' } }); const b = n; h({ isComposing: false, target: { value: 'ㄷ' } });
  ok(!!m && a === 0 && b === 1 && n === 2, '#' + id + ': 낱자로 끝나면 기다리고 · 글자가 다 되면 그림 · 조합이 아니면 늘 그림');
});
ok.end();
