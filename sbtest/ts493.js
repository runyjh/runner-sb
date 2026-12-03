// S493: 올인원 휴대폰 화면 — 노선관리에서 노선 한 창(#rtDet · 아래에서 올라와 화면을 덮는 창)을 연 채 [뒤로]를 누르면
//   창이 닫히지 않고 앞 화면(홈)으로 넘어가던 것. 규칙은 「뒤로가기 = 열린 창·서랍이 있으면 먼저 닫음」(S154 는 이 창도 「창」으로 침).
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const line = (re) => { const m = re.exec(ad); return m ? m[0] : ''; };
const lUp = line(/\n  const rtDetUp = [^\n]*\n/), lOm = line(/\n  const openModals = [^\n]*\n/);
ok(!!lOm, 'openModals 줄');
const mk = (mobile, detHidden, modals) => {
  const det = { id: 'rtDet', classList: { contains: (c) => c === 'hidden' && detHidden } };
  const $ = (s) => (s === '#rtDet' ? det : null), $$ = (s) => (s === '.modal' ? modals.slice() : []);
  const document = { documentElement: { classList: { contains: (c) => c === 'm' && mobile } } };
  return new Function('$', '$$', 'document', lUp + lOm + '\n return openModals();')($, $$, document);
};
const md = (id, hidden) => ({ id, classList: { contains: (c) => c === 'hidden' && hidden } });
let r;
try {
  r = mk(true, false, []); ok(r.length === 1 && r[0].id === 'rtDet', '휴대폰 · 노선 한 창이 열려 있으면 [뒤로]가 닫을 창으로 침 (지금 ' + r.map((x) => x.id) + ')');
  r = mk(true, false, [md('rpHist', false)]); ok(r.length === 2 && r[r.length - 1].id === 'rpHist', '그 위에 뜬 창(이력)이 먼저 닫힘');
  r = mk(true, true, [md('a', true)]); ok(r.length === 0, '닫혀 있으면 없음');
  r = mk(false, false, []); ok(r.length === 0, 'PC(옆에 붙는 창)는 그대로');
} catch (e) { ok(false, '돌리는 중 오류 ' + e.message); }
// [뒤로]가 누르는 단추: 창 안에서 「닫기」 글자 단추를 찾음 → 노선 한 창의 [닫기](data-rtd="close")가 그 단추
ok(/data-rtd="edit">노선 수정<\/button><button type="button" class="btn sm ghost" data-rtd="close">닫기<\/button>/.test(ad), '노선 한 창의 [닫기] 단추');
ok(/\/\^\(닫기\|취소\|아니오\)\$\/\.test\(\(b\.textContent \|\| ''\)\.trim\(\)\)/.test(ad), '[뒤로]는 「닫기」 단추를 누름');
ok(/if \(act === 'close'\) return rtDetOpen\(''\);/.test(ad), '[닫기] = 창 닫기');
// 창이 열리고 닫힐 때 [뒤로] 준비(history)를 맞춤
ok(/mo\.observe\(\$\('#rtDet'\), \{ attributes: true, attributeFilter: \['class'\] \}\);/.test(ad), '노선 한 창이 열릴 때 [뒤로] 준비');
// 옛 줄은 그대로 (ts272 · ts261)
ok(/const need = viewHist\.length > 0 \|\| openModals\(\)\.length > 0 \|\| !!shownDrawer\(\) \|\| mMoreOpen\(\);/.test(ad) && /'\.modal, #drawer, #bdrawer, #mMore'/.test(ad), '옛 줄 그대로');
console.log(fails ? 'FAILED ' + fails : 'ts493 ok'); process.exit(fails ? 1 : 0);
