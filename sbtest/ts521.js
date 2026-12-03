// S521: 올인원 어드민 업로드 테이블 — [쿠팡 업로드 엑셀]을 누르면 표를 서버에서 새로 받는데, 그때는 「스케줄을 아직 안 넣은 주는 빼기」를 안 해서
// 빈 주 탭(출근 0건)이 생기고 미입차 건수가 빈 주의 노선 전부만큼 늘어 보이던 것 → 창을 열 때와 같은 규칙으로.
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
const ok = F.report();
const cut = (a, b) => { const i = ad.indexOf(a), j = i < 0 ? -1 : ad.indexOf(b, i); return i < 0 || j < 0 ? '' : ad.slice(i, j); };
const wk = cut("  const upWk = (tab) =>", "\n  function upTabsRender() {");
const tabs = cut("  function upTabsRender() {", "\n  function upRenderChg() {");
const live = cut("  function upLiveWeeks(r) {", "\n  function upMake() {"); /* 예전 코드에는 없음 */
const hd = cut("  $('#upXlsx').addEventListener('click', () => {", "\n  /**\n   * 쿠팡 업로드 엑셀 = ");
ok(!!wk && !!tabs && !!hd, '업로드 표 코드 조각을 찾음');
const day = (n) => { const d = new Date(Date.UTC(2026, 10, 29 + n)); return d.toISOString().slice(0, 10); };
const dates = Array.from({ length: 28 }, (_, i) => day(i));
const row = (d) => [d, '1', '군포1', 'WAVE1', 'a@b', '출근', 'D1', '200A', '', '', '기사'];
const mk = (w3) => ({ ok: true, dates, target: '2026-12-05', weeks: [[row('2026-12-05')], [row('2026-12-07'), row('2026-12-08')], w3 ? [row('2026-12-14')] : [], []], keys: [[], [], [], []],
  missing: [['2026-12-05', '', '군포1', '', '미입차'], ['2026-12-09', '', '군포1', '', '미입차'], ['2026-12-15', '', '군포1', '', '미입차'], ['2026-12-16', '', '군포1', '', '미입차'], ['2026-12-22', '', '군포1', '', '미입차']],
  dups: [['2026-12-23', '', '군포1']], roster: [{ camp: '군포1', id: 'a@b' }], cpVendor: 'V', cpBizNo: '1' });
const go = async (first, fresh, tab) => {
  const D = F.dom(); const bar = D.$('#upTabs'); bar.insertAdjacentHTML = (p, h) => { bar.innerHTML += h; };
  const B = { $: D.$, $$: () => [], esc: (s) => String(s), UPSD: { r: {} }, sPending: {}, SD: { dates }, toasts: [], xl: 0, toast: (t) => B.toasts.push(t), upTabsFit: () => {}, upRender: () => {}, upXlsxNow: () => { B.xl++; B.at = B.get().upTab; }, api: () => Promise.resolve(fresh) };
  F.run('let upRes = null, upTab = "w1";\n' + wk + '\n' + tabs + '\n' + live + '\n' + hd + '\nscope.set = (r, t) => { upRes = r; upTab = t; }; scope.get = () => ({ upRes, upTab }); scope.paint = upTabsRender;', B);
  /* 창을 열었을 때의 모습(upMake 가 하는 일): 스케줄이 든 주만 */
  first.wkOn = first.weeks.map((w) => !!w.length); const lv = new Set(); first.wkOn.forEach((on, i) => { if (on) dates.slice(i * 7, i * 7 + 7).forEach((d) => lv.add(d)); });
  first.missing = first.missing.filter((x) => lv.has(x[0])); first.dups = first.dups.filter((x) => lv.has(x[0]));
  B.set(first, tab || 'w1'); B.paint(); const before = bar.innerHTML;
  D.els['#upXlsx']._ls ? D.els['#upXlsx']._ls.click() : null;
  await F.tick(20);
  return { B, before, after: bar.innerHTML, st: B.get() };
};
const nTab = (h) => (h.match(/data-up="w\d"/g) || []).length, nMi = (h) => +((/미입차 (\d+)건/.exec(h) || [])[1]), nDup = (h) => +((/중복 (\d+)건/.exec(h) || [])[1]);
(async () => {
  let D0 = F.dom(); ok(typeof D0.$('#x').addEventListener === 'function', '가짜 화면 준비');
  let r = await go(mk(false), mk(false));
  if (!r.st.upRes) { ok(false, '[쿠팡 업로드 엑셀] 누름 코드가 돌지 않음'); return ok.end(); }
  ok(nTab(r.before) === 2 && nMi(r.before) === 2 && nDup(r.before) === 0, '창을 열었을 때: 주차 탭 2개 · 미입차 2건 · 중복 0건');
  ok(nTab(r.after) === 2, '엑셀을 받은 뒤에도 주차 탭은 스케줄이 든 2주만 (지금 ' + nTab(r.after) + '개)');
  ok(nMi(r.after) === 2, '엑셀을 받은 뒤에도 미입차는 2건 (지금 ' + nMi(r.after) + '건)');
  ok(nDup(r.after) === 0, '엑셀을 받은 뒤에도 빈 주의 중복은 안 셈 (지금 ' + nDup(r.after) + '건)');
  ok(r.B.xl === 1 && r.B.at === 'w1', '엑셀은 고른 주차 그대로 한 번 받음');
  r = await go(mk(false), mk(true));
  ok(nTab(r.after) === 3 && nMi(r.after) === 4, '그 사이 셋째 주에 스케줄이 들어왔으면 그 주 탭 · 미입차는 나옴');
  r = await go(mk(true), mk(false), 'w3');
  ok(r.B.at === 'w3' && r.st.upTab === 'w1' && nTab(r.after) === 2, '고른 주차가 그 사이 비워졌으면 받은 뒤 스케줄이 든 첫 주차로 (지금 ' + r.st.upTab + ')');
  ok.end();
})();
