// S550: 올인원 업무스케줄 — 댓글을 쓰다가(댓글 칸이 열린 채) 그 메모에 📎 첨부를 올리면, 메모 칸을 통째로 다시 그리면서
//   쓰던 글 · 댓글에 고른 첨부가 사라지고 댓글 칸이 닫히던 것(S545) → 다시 그릴 때 쓰던 댓글을 새 칸으로 옮김
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const F = require('./_spinlib.js');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const sw = F.fnSrc(ad, 'function mfSwap(el, m) {'), pa = F.fnSrc(ad, 'function mfPaint(m) {'), ld = F.fnSrc(ad, 'function mfLoad() {');
ok(!!sw, '다시 그리는 도우미(mfSwap)가 있음');
ok(/mfSwap\(el, m\)/.test(pa) && !/el\.replaceWith\(nb\.firstChild\)/.test(pa), '올리기 시작 · 끝에 다시 그릴 때 도우미를 씀');
ok(/mfSwap\(el, x\)/.test(ld) && !/el\.replaceWith\(nb\.firstChild\)/.test(ld), '보기 주소가 도착해 다시 그릴 때도 도우미를 씀');
const mkForm = (hidden, val, mf, n) => { const cls = new Set(hidden ? ['hidden'] : []); const inp = { value: val, focused: false, focus() { this.focused = true; } }, cnt = { textContent: n || '' };
  const f = { _cls: cls, classList: { contains: (c) => cls.has(c), remove: (c) => cls.delete(c), add: (c) => cls.add(c) }, q: { input: inp, '.mf-n': cnt } }; if (mf) f._mf = mf; return f; };
const mkMemo = (form) => ({ form, replaced: null, replaceWith(x) { this.replaced = x; } });
const run = (oldForm, active) => {
  const ne = mkMemo(mkForm(true, '', null, ''));
  const doc = { createElement: () => ({ set innerHTML(v) { this.html = v; }, firstChild: ne }), activeElement: active ? oldForm.q.input : null };
  const $ = (s, r) => (s === '[data-cform]' ? (r && r.form) || null : r && r.q ? r.q[s] : null);
  const el = mkMemo(oldForm);
  new Function('$', 'document', 'memoHtml', sw + '\n return mfSwap;')($, doc, () => '<div class="memo"></div>')(el, { id: 'M1' });
  return { el, ne };
};
if (sw) {
  const files = [{ name: 'a.jpg' }];
  let x = run(mkForm(false, '쓰던 댓글', files, '📎 1개'), true);
  ok(x.el.replaced === x.ne, '메모 칸은 새 칸으로 바뀜');
  ok(!x.ne.form._cls.has('hidden') && x.ne.form.q.input.value === '쓰던 댓글', '열려 있던 댓글 칸은 열린 채 · 쓰던 글 그대로');
  ok(x.ne.form._mf === files && x.ne.form.q['.mf-n'].textContent === '📎 1개', '댓글에 고른 첨부 · 「📎 1개」 표시도 그대로');
  ok(x.ne.form.q.input.focused, '글 쓰던 칸에 다시 커서 (휴대폰 자판이 안 내려감)');
  x = run(mkForm(false, '글만', null, ''), false);
  ok(x.ne.form.q.input.value === '글만' && !x.ne.form._mf && !x.ne.form.q.input.focused, '첨부 없이 글만 쓰던 것도 그대로 · 커서가 다른 데 있었으면 안 옮김');
  x = run(mkForm(true, '', null, ''), false);
  ok(x.el.replaced === x.ne && x.ne.form._cls.has('hidden'), '댓글 칸이 닫혀 있었으면 예전 그대로(닫힌 채)');
  x = run(null, false);
  ok(x.el.replaced === x.ne, '댓글 칸이 없는 칸도 오류 없이 바뀜');
}
console.log(fails ? 'FAILED ' + fails : 'ts550 ok'); process.exit(fails ? 1 : 0);
