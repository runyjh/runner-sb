// S596: 올인원 나머지 찾기 칸 — 품앗이(#paQ) · 게시판(#bmQ)(서버에서 찾음) / 협상·수수료(#feQ) · 전체 단가표(#xpQ) · 단가(#pfQ) · 수행률 · SLA · 프레시백 가중(#rpQ · #slQ · #fbQ)
//   한글 조합 중 입력을 모두 건너뛰어 마지막 글자가 빠진 채(「군포」 → 「군」)로 찾거나, 서버 찾기는 0.4초 뒤 그때 칸 값(「홍길ㄷ」)으로 찾았다
//   → 글자 하나가 다 된 때에는 조합 중에도 찾고, 낱자로 끝난 동안에는 기다림(서버 찾기는 걸어 둔 요청도 거둠) — S595 와 같은 규칙
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const mid = (ad.match(/\n  (const imeMid = [^\n]*)\n/) || [])[1] || 'const imeMid = () => { throw new Error("imeMid 없음"); };';
// 1) 서버에서 찾는 칸: 걸어 둔 요청이 낱자 상태(홍길ㄷ)로 나가지 않아야 한다
[['paQ', 'paQT', 'loadPumasi'], ['bmQ', 'bmQT', 'loadBoardAdm']].forEach(([id, tv, ld]) => {
  const m = ad.match(new RegExp('\\n  (let ' + tv + " = 0; \\$\\('#" + id + "'\\)\\.addEventListener\\('input', [^\\n]*?\\}\\);)"));
  ok(!!m, '#' + id + ' 코드 줄');
  let h = null, tm = null; const el = { value: '', addEventListener: (n, f) => { h = f; } }; const sent = [];
  try { new Function('$', ld, 'setTimeout', 'clearTimeout', mid + '\n' + (m ? m[1] : ''))(() => el, () => sent.push(el.value), (f) => { tm = f; return 1; }, () => { tm = null; }); } catch (e) { ok(false, '#' + id + ' 돌리기: ' + e.message); }
  const inp = (v, c) => { el.value = v; if (h) h({ isComposing: c, target: el }); }, tick = () => { const f = tm; tm = null; if (f) f(); };
  inp('홍길', undefined); inp('홍길ㄷ', true); tick();
  ok(sent.length === 0, '#' + id + ': 「홍길ㄷ」에서 멈춰도 낱자가 든 말로 서버를 부르지 않음 (지금: ' + JSON.stringify(sent) + ')');
  inp('홍길도', true); inp('홍길동', true); tick();
  ok(sent.join() === '홍길동', '#' + id + ': 「홍길동」을 다 치면 그 말로 한 번 찾음 (지금: ' + JSON.stringify(sent) + ')');
  inp('홍길동ㅇ', true); inp('홍길동ㅇ', undefined); tick();
  ok(sent.length === 2, '#' + id + ': 조합이 끝나면(빈칸 · Enter) 그대로 찾음');
  inp('200', false); tick(); ok(sent[sent.length - 1] === '200', '#' + id + ': 숫자 · 영어는 예전 그대로');
});
// 2) 화면에서 거르는 칸(줄만 다시 그림)
[['feQ', 'NG', 'feRenderRows'], ['xpQ', 'XP', 'xpRenderRows'], ['pfQ', 'pf', 'renderPriceRows']].forEach(([id, st, rn]) => {
  const m = ad.match(new RegExp("\\n    (if \\(t\\.id === '" + id + "'\\) \\{[^\\n]*\\})\\n"));
  ok(!!m, '#' + id + ' 코드 줄');
  const S = { q: '' }; let n = 0; let h = () => {};
  try { h = new Function(st, rn, 'ngLogRender', mid + '\nreturn (e) => { const t = e.target; ' + (m ? m[1] : '') + ' };')(S, () => { n++; }, () => {}); } catch (e) { ok(false, '#' + id + ' 돌리기: ' + e.message); }
  const inp = (v, c) => h({ isComposing: c, target: { id, value: v } });
  inp('군', true); const a = n, qa = S.q; inp('군ㅍ', true); const b = n; inp('군포', true);
  ok(a === 1 && qa === '군' && b === 1 && n === 2 && S.q === '군포', '#' + id + ': 「군포」를 치면 「군포」로 거름 · 낱자(군ㅍ) 동안은 기다림 (지금: ' + [a, b, n, S.q].join(' ') + ')');
});
// 3) 수행률 · SLA · 프레시백 가중 (한 곳에서 받음)
const r3 = ad.match(/\$\$\('\.rp-box'\)\.forEach\(\(bx\) => bx\.addEventListener\('input', \(e\) => \{\n    if \(([^\n]*)\) return;\n/);
ok(!!r3 && new Function('e', mid + '\nreturn [' + [true, true, false].map((c, i) => '((e) => (' + (r3 ? r3[1] : 'true') + '))({ isComposing: ' + c + ', target: { value: ' + JSON.stringify(['군ㅍ', '군포', 'ㅍ'][i]) + ' } })').join(', ') + '];')().join() === 'true,false,false', '#rpQ · #slQ · #fbQ: 낱자로 끝난 조합 중에만 기다림');
ok.end();
