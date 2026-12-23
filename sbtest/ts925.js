// (S925) 기사앱 회원가입 [중복확인]: 확인하는 사이 아이디를 고쳤으면 옛 답(「사용할 수 있는 아이디입니다」)을 고친 아이디 아래에 보이지 않음
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const L = F.read(root, 'Index.html').split('\n');
const ok = F.report();
const i = L.findIndex((l) => l.indexOf("$('#suIdCheck').addEventListener('click', () => {") >= 0);
let j = i; while (j < i + 16 && L[j] !== '  });') j++;
ok(i > 0 && L[j] === '  });', '코드 조각: 중복확인 단추');
const frag = L.slice(i, j + 1).join('\n');
const mk = () => {
  const els = {}, B = { calls: [], idChecked: '' };
  B.$ = (s) => els[s] || (els[s] = { value: '', textContent: '', className: '', addEventListener(ev, fn) { els[s]['on' + ev] = fn; } });
  B.api = (fn, id) => new Promise((res) => { B.calls.push({ fn, id, res }); });
  F.run(frag, B); B.id = B.$('#suId'); B.h = B.$('#suIdHint'); B.click = () => els['#suIdCheck'].onclick(); return B;
};
(async () => {
  let B = mk(); B.id.value = 'abc'; B.click(); await F.tick(5);
  B.calls[0].res({ ok: true, available: true }); await F.tick(10);
  ok(B.idChecked === 'abc' && /사용할 수 있는/.test(B.h.textContent), '그대로 두면 「사용할 수 있는 아이디입니다」 (예전과 같음)');
  B = mk(); B.id.value = 'abc'; B.click(); await F.tick(5);
  B.id.value = 'abcd'; B.h.textContent = ''; /* 화면의 input 처리가 안내를 비움 */
  B.calls[0].res({ ok: true, available: true }); await F.tick(10);
  ok(!/사용할 수 있는/.test(B.h.textContent) && B.idChecked === '', '확인하는 사이 아이디를 고치면 옛 답을 안 보임 (안내: "' + B.h.textContent + '")');
  B = mk(); B.id.value = 'abc'; B.click(); await F.tick(5);
  B.id.value = 'abcd'; B.h.textContent = '';
  B.calls[0].res({ ok: true, available: false }); await F.tick(10);
  ok(!/이미 가입된/.test(B.h.textContent), '「이미 가입된 아이디」도 고친 아이디 아래에 안 보임');
  B = mk(); B.id.value = ' abc '; B.click(); await F.tick(5);
  B.calls[0].res({ ok: true, available: true }); await F.tick(10);
  ok(B.idChecked === 'abc', '앞뒤 빈칸은 같은 아이디로 봄');
  ok.end();
})();
