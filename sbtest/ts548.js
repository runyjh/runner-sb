// S548: 올인원 업무스케줄 첨부 「크게 보기」(화면을 다 덮는 창 #mfView · S545)를 연 채 휴대폰 [뒤로]를 누르면
//   창은 그대로 두고 뒤 화면이 바뀌고, 한 번 더 누르면 앱이 닫히던 것 → 그 창만 닫힘 (S541 미리보기와 같은 모양)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const sig = "window.addEventListener('popstate', () => {";
const a = ad.indexOf(sig, ad.indexOf('const viewHist = [];')), b = ad.indexOf('const ms = openModals();', a);
ok(a > 0 && b > a, '[뒤로] 코드를 찾음');
ok(/box\.id = 'mfView'/.test(ad), '크게 보기 창은 그대로');
const run = (open, appHidden, pvOpen) => {
  const log = [], st = { admSkip: false, admGuard: true };
  const cls = new Set(open ? [] : ['hidden']);
  const mv = open === null ? null : { innerHTML: '<video>', classList: { contains: (c) => cls.has(c), add: (c) => { cls.add(c); log.push('mv-hide'); } } };
  const pv = pvOpen ? { querySelector: (s) => (s === '[data-pv="close"]' ? { click: () => log.push('pv-close') } : null) } : null;
  const $ = (s) => (s === '#mfView' ? mv : s === '#docPv' ? pv : s === '#app' ? { classList: { contains: () => !!appHidden } } : null);
  const h = new Function('$', 'viewHist', 'setTimeout', 'admSyncBack', 'ST', 'let admSkip = ST.admSkip, admGuard = ST.admGuard; return () => {' + ad.slice(a + sig.length, b) + ' return "through"; };')($, [], (f) => { log.push('sync-later'); }, () => {}, st);
  return { r: h(), log, mv };
};
if (a > 0 && b > a) {
  let x = run(true, false);
  ok(x.r !== 'through' && x.log[0] === 'mv-hide' && x.mv.innerHTML === '', '크게 보기가 떠 있으면 [뒤로] = 그 창만 닫고 내용(동영상)도 비움 (뒤 화면은 안 건드림)');
  ok(x.log.indexOf('sync-later') >= 0, '닫은 뒤 [뒤로] 준비를 다시 맞춤');
  x = run(false, false);
  ok(x.r === 'through' && x.log.length === 0, '닫혀 있으면 예전 그대로');
  x = run(null, false);
  ok(x.r === 'through' && x.log.length === 0, '아직 한 번도 안 열었으면(창 없음) 예전 그대로');
  x = run(true, true);
  ok(x.r !== 'through' && x.log.length === 0, '로그인 화면에서는 아무것도 안 함 (S261)');
  x = run(false, false, true);
  ok(x.r !== 'through' && x.log[0] === 'pv-close', '서류 미리보기(S541)는 그대로');
}
// 여는 쪽: 첫 화면에서 열어도 [뒤로]가 앱을 닫지 않게 준비 · ✕ / Esc 로 닫으면 준비를 되돌림
const F = require('./_spinlib.js'), mo = F.fnSrc(ad, 'function mfOpen(m, fid) {');
ok(/box\.classList\.remove\('hidden'\); show\(\);\s*if \(!admGuard\) \{ try \{ history\.pushState\(\{ adm: 1 \}, ''\); admGuard = true; \}/.test(mo), '열 때 [뒤로] 준비(한 칸)를 만들어 둠');
ok((mo.match(/box\.classList\.add\('hidden'\); box\.innerHTML = ''; setTimeout\(admSyncBack, 0\);/g) || []).length === 2, '✕ · 바깥 누름 · Esc 로 닫으면 준비를 다시 맞춤');
console.log(fails ? 'FAILED ' + fails : 'ts548 ok'); process.exit(fails ? 1 : 0);
