// S597: 올인원 기사앱 확인 기록 — 휴대폰에서 [미리 보기]를 누르면 단추 옆에 「미리 보기 열기 ›」 링크가 생기는데,
//   30초마다 저절로 새로 그리면서(#alBody 를 통째로 다시 씀) 그 링크가 사라졌음 → 링크가 떠 있거나 열쇠를 받는 중이면 저절로 새로 그리기를 쉼
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const m = ad.match(/\n  setInterval\(\(\) => \{ const v = \$\('#view-applog'\);[^\n]*\}, 30000\);/);
ok(!!m, '코드 줄: 30초마다 새로 받기');
const h = ad.match(/\n  function alPvHold\(\) \{[^\n]*\}/);
ok(!!h, '코드 줄: alPvHold');
const run = (st) => {
  let calls = 0, tick = null;
  const body = { querySelectorAll: () => st.btns || [] };
  const view = { classList: { contains: () => !!st.hidden } };
  const $ = (sel) => sel === '#view-applog' ? view : sel === '#alBody' ? body : sel === '#alBody .pv-open' ? (st.link ? {} : null) : null;
  const src = (h ? h[0] : '') + (m ? m[0] : '');
  try { new Function('$', 'AL', 'loadAppLog', 'setInterval', 'document', src)($, { d: st.noData ? null : {}, loading: st.loading || null }, () => { calls++; }, (f) => { tick = f; }, { visibilityState: st.vis || 'visible' }); if (tick) tick(); } catch (e) { return 'ERR ' + e.message; }
  return calls;
};
ok(run({}) === 1, '아무것도 없으면 30초마다 새로 받음 (그대로)');
ok(run({ link: true }) === 0, '「미리 보기 열기」 링크가 떠 있으면 쉼');
ok(run({ btns: [{ disabled: false }, { disabled: true }] }) === 0, '미리 보기 열쇠를 받는 중(단추 꺼짐)이면 쉼');
ok(run({ btns: [{ disabled: false }] }) === 1, '단추가 켜져 있으면 새로 받음');
ok(run({ hidden: true }) === 0 && run({ vis: 'hidden' }) === 0 && run({ loading: 1 }) === 0 && run({ noData: true }) === 0, '다른 화면 · 가려짐 · 받는 중 · 처음 전에는 그대로 쉼');
// 링크는 누르면(0.3초 뒤) · 10분 뒤 없어짐 → 쉬는 것이 끝없이 이어지지 않음
ok(/a\.addEventListener\('click', \(\) => setTimeout\(\(\) => \{ if \(a\.parentNode\) a\.remove\(\); \}, 300\)\);/.test(ad) && /setTimeout\(\(\) => \{ if \(a\.parentNode\) a\.remove\(\); \}, 600000\);/.test(ad), '링크는 누르면 · 10분 뒤 치움 (그대로)');
console.log(bad ? 'FAILED ' + bad + '/' + n : 'ok ' + n); process.exit(bad ? 1 : 0);
