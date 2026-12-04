// S541: 올인원 배번호 서류 「미리보기」(화면을 다 덮는 창 #docPv)를 연 채 휴대폰 [뒤로]를 누르면
//   미리보기는 그대로 두고 뒤의 신청 창이 닫히고, 한 번 더 누르면 뒤 화면까지 바뀌던 것 → 미리보기만 닫힘
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const sig = "window.addEventListener('popstate', () => {";
const a = ad.indexOf(sig, ad.indexOf('const viewHist = [];')), b = ad.indexOf('const ms = openModals();', a);
ok(a > 0 && b > a, '[뒤로] 코드를 찾음');
ok(/m\.id = 'docPv';/.test(ad) && /data-pv="close">닫기<\/button>/.test(ad) && /if \(b2\.dataset\.pv === 'close'\) return close\(\);/.test(ad), '미리보기 창과 [닫기] 단추는 그대로');
const run = (pvOpen, appHidden) => {
  const log = [], st = { admSkip: false, admGuard: true };
  const pv = pvOpen ? { querySelector: (s) => (s === '[data-pv="close"]' ? { click: () => log.push('pv-close') } : null) } : null;
  const $ = (s) => (s === '#docPv' ? pv : s === '#app' ? { classList: { contains: () => !!appHidden } } : null);
  const h = new Function('$', 'viewHist', 'setTimeout', 'admSyncBack', 'ST', 'let admSkip = ST.admSkip, admGuard = ST.admGuard; return () => {' + ad.slice(a + sig.length, b) + ' return "through"; };')($, [], (f) => { log.push('sync-later'); }, () => {}, st);
  return { r: h(), log };
};
if (a > 0 && b > a) {
  let x = run(true, false);
  ok(x.r !== 'through' && x.log[0] === 'pv-close', '미리보기가 떠 있으면 [뒤로] = 미리보기 [닫기]만 (뒤의 창 · 화면은 안 건드림)');
  ok(x.log.indexOf('sync-later') >= 0, '닫은 뒤 [뒤로] 준비를 다시 맞춤 (뒤의 신청 창이 다음 [뒤로]로 닫히게)');
  x = run(false, false);
  ok(x.r === 'through' && x.log.length === 0, '미리보기가 없으면 예전 그대로');
  x = run(true, true);
  ok(x.r !== 'through' && x.log.length === 0, '로그인 화면에서는 예전 그대로 아무것도 안 함 (S261)');
}
console.log(fails ? 'FAILED ' + fails : 'ts541 ok'); process.exit(fails ? 1 : 0);
