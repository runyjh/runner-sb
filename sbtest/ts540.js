// S540: 기사앱 품앗이 「일감 정보」 창(#pmSheet)을 연 채 휴대폰 [뒤로]를 누르면 창은 그대로 두고 뒤 화면만 홈으로 나가던 것
//   (다른 창 10개는 [뒤로]로 닫히는 목록에 있는데 이 창만 빠져 있었음 · 한 번 더 누르면 앱이 닫힘)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const a = idx.indexOf("  const BASE_VIEWS = ['home'"), b = idx.indexOf('  // 팝업이 열리고 닫힐 때도 뒤로가기 자리를 맞춘다');
ok(a > 0 && b > a, '[뒤로] 코드를 찾음');
// 화면에 있는 모든 창(.ihelp)이 [뒤로]로 닫히는 목록에 있는지
const ids = []; idx.replace(/<div class="ihelp[^"]*" id="([A-Za-z]+)"/g, (m, id) => { ids.push(id); return m; });
const list = (/const OVERLAYS = \[([^\]]*)\]/.exec(idx) || [, ''])[1];
ok(ids.length >= 11 && ids.indexOf('pmSheet') >= 0, '창 목록을 읽음 (' + ids.length + ')');
ids.forEach((id) => ok(list.indexOf("'#" + id + "'") >= 0, '#' + id + ' 창이 [뒤로]로 닫히는 목록에 있음'));
// 돌려 보기: 품앗이 화면에서 일감 정보 창을 열고 [뒤로]
function world() {
  const els = {}, clicks = [], hist = { n: 0 };
  const el = (id) => els[id] || (els[id] = { id, _c: { hidden: true }, innerHTML: 'x', style: {}, classList: { contains: (k) => !!els[id]._c[k], add: (k) => { els[id]._c[k] = true; }, remove: (k) => { delete els[id]._c[k]; } }, click: () => clicks.push(id) });
  const document = { querySelector: (s) => el(s.replace(/^#/, '')), getElementById: (id) => el(id) };
  const history = { pushState: () => { hist.n++; }, back: () => { hist.n--; } };
  let pop = null; const window = { addEventListener: (n, f) => { if (n === 'popstate') pop = f; } };
  const st = { curView: 'pumasi' };
  new Function('document', 'history', 'window', 'setTimeout', 'ST', 'let curView = ST.curView; ST.set = (v) => { curView = v; };' + idx.slice(a, b) + '\nST.sync = syncBack; ST.open = overlayOpen;')(document, history, window, (f) => f(), st);
  return { el, clicks, hist, st, pop: () => pop() };
}
if (a > 0 && b > a) {
  const w = world(); w.st.sync();
  w.el('pmSheet').classList.remove('hidden'); w.st.sync();
  ok(w.st.open() === '#pmSheet', '일감 정보 창이 열린 것을 앎');
  w.pop();
  ok(w.el('pmSheet').classList.contains('hidden'), '[뒤로] → 일감 정보 창이 닫힘');
  ok(w.clicks.indexOf('pmBack') < 0, '[뒤로] → 뒤의 품앗이 화면은 그대로 (홈으로 안 나감)');
  ok(w.el('pmSheetB').innerHTML === '', '닫을 때 창 내용도 비움 (✕ 로 닫을 때와 같게)');
  w.pop();
  ok(w.clicks.indexOf('pmBack') >= 0, '창이 닫힌 뒤 [뒤로] → 품앗이 화면의 ← 단추');
  // 지원 확인 창이 정보 창 위에 떠 있으면 확인 창부터
  const w2 = world(); w2.el('pmSheet').classList.remove('hidden'); w2.el('pmAsk').classList.remove('hidden'); w2.st.sync(); w2.pop();
  ok(w2.clicks.indexOf('pmAskNo') >= 0 && !w2.el('pmSheet').classList.contains('hidden'), '확인 창이 위에 있으면 확인 창만 닫힘');
  // 다른 창은 예전 그대로
  const w3 = world(); w3.el('bibM').classList.remove('hidden'); w3.st.sync(); w3.pop();
  ok(w3.el('bibM').classList.contains('hidden') && w3.clicks.length === 0, '배번호 안내 창은 예전처럼 닫힘');
}
console.log(fails ? 'FAILED ' + fails : 'ts540 ok'); process.exit(fails ? 1 : 0);
