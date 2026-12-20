// (S834) 기사앱 「알림음」 고르는 창(#sndPop)을 연 채 휴대폰 [뒤로]를 누르면 창은 그대로 두고 뒤 화면(마이페이지)만 홈으로 나가던 것
//   (다른 창들은 [뒤로]로 닫히는 목록 OVERLAYS 에 있는데 이 창만 빠져 있었음)
//  사용: node sbtest/ts834.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const idx = fs.readFileSync(path.join(root, 'src', 'Index.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const a = idx.indexOf("  const BASE_VIEWS = ['home'"), b = idx.indexOf('  // 팝업이 열리고 닫힐 때도 뒤로가기 자리를 맞춘다');
ok(a > 0 && b > a, '[뒤로] 코드를 찾음');
const ids = []; idx.replace(/<div class="ihelp[^"]*" id="([A-Za-z]+)"/g, (m, id) => { ids.push(id); return m; });
const list = (/const OVERLAYS = \[([^\]]*)\]/.exec(idx) || [, ''])[1];
ok(ids.indexOf('sndPop') >= 0, '알림음 창이 화면에 있음');
ok(list.indexOf("'#sndPop'") >= 0, '#sndPop 창이 [뒤로]로 닫히는 목록에 있음');
ids.forEach((id) => ok(list.indexOf("'#" + id + "'") >= 0, '#' + id + ' 창이 [뒤로]로 닫히는 목록에 있음'));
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
  const w = world(); w.st.set('my'); w.st.sync();
  w.el('sndPop').classList.remove('hidden'); w.st.sync();
  ok(w.st.open() === '#sndPop', '알림음 창이 열린 것을 앎');
  w.pop();
  ok(w.el('sndPop').classList.contains('hidden'), '[뒤로] → 알림음 창이 닫힘');
  ok(w.clicks.length === 0, '[뒤로] → 뒤의 마이페이지는 그대로 (홈으로 안 나감)');
  // 일감 정보 창은 예전 그대로 (내용도 비움)
  const w2 = world(); w2.el('pmSheet').classList.remove('hidden'); w2.st.sync(); w2.pop();
  ok(w2.el('pmSheet').classList.contains('hidden') && w2.el('pmSheetB').innerHTML === '', '일감 정보 창은 예전처럼 닫힘');
}
console.log(fails ? 'FAILED ' + fails : 'ts834 ok'); process.exit(fails ? 1 : 0);
