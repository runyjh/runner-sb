// S803 기사앱: 로그아웃 뒤(공용 폰 다른 기사) 늦게 온 앞 기사의 마이페이지 · 수행률 · 알림 답이 화면을 다시 채우던 것 → 지금 로그인과 다르면 버림
const F = require('./_fakedom.js'), ok = F.report();
const dir = process.argv[2] || require('path').join(__dirname, '..', 'runyjh', 'runner-allinone');
const src = F.read(dir, 'Index.html');
const G = /^\s*if \(store\.get\(TOKEN\) !== token\) return;/;
const head = (fn) => { const i = src.indexOf("api('" + fn + "', token"); if (i < 0) return ''; const j = src.indexOf('=> {', i); return src.slice(j + 4, src.indexOf('\n', j + 4) + 200); };
['api_myInfo', 'api_myFb', 'api_myFake', 'api_myPerf', 'api_pmAlerts'].forEach((fn, k) => {
  const h = head(fn);
  ok(G.test(h) || G.test(h.split('\n')[1] || ''), (k + 1) + ' ' + fn + ' 답은 맨 앞에서 로그인이 바뀌었는지 봄');
});
// 실제로 돌려 봄: myFb 조각
const s = F.fnSrc(src, 'function loadMyFb(token) {');
let painted = 0; const D = F.dom();
const B = { $: (q) => { const e = D.$(q); Object.defineProperty(e, 'innerHTML', { set() { painted++; }, get() { return ''; }, configurable: true }); return e; }, store: { get: () => 'NEW' }, TOKEN: 'k', api: () => Promise.resolve({ ok: true, routes: [{ code: '200A' }] }) };
F.run(s + '\nloadMyFb("OLD");', B);
setTimeout(() => { ok(painted === 0, '6 다른 기사의 답이면 그리지 않음 (그린 횟수 ' + painted + ')'); ok.end(); }, 30);
