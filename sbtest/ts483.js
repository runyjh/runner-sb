// (S483) 이슈 관리: 결과 없이 남긴 기록(S482 뒤로는 오늘 남긴 것도 있음)이 「예전 기록」 탭에 들어가던 것
//  → 줄의 이름표(「기록만」)와 같은 말 「기록만」 탭으로. 탭 고르기(IS.code) · 기사별 요약도 같은 이름을 씀
//  사용: node sbtest/ts483.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const A = D.read(process.argv[2], 'Admin.html');
const line = (re) => { const m = re.exec(A); return m ? m[0] : ''; };
const rc = line(/\n {2}const isRc = [^\n]*/), rec = line(/\n {2}const IS_REC = [^\n]*/), tabOf = line(/\n {2}const isTabOf = [^\n]*/);
const tabs = line(/\n {4}const tabs = \['전체'\]\.concat\(IS\.results, \[IS\.unset\][^\n]*/);
ok(rc && tabOf && tabs, '0 이름표 · 탭 이름 · 탭 줄을 찾음');
let f;
try { f = new Function('esc', 'IS', 'base', rc + rec + tabOf + tabs + '\n return { isRc: isRc, isTabOf: isTabOf, tabs: tabs };'); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); }
if (f) {
  const IS = { results: ['미입차', '노쇼', '병가', '물량조율'], unset: '사유 미정' }, esc = (v) => String(v == null ? '' : v);
  const today = { result: '', kind: '차량고장', mi: false }, old = { result: '', kind: '기타', mi: true }, mi = { result: '미입차', kind: '질병', mi: true };
  const r = f(esc, IS, [today, old, mi]);
  const badge = String(r.isRc('')).replace(/<[^>]+>/g, '');
  const last = r.tabs[r.tabs.length - 1];
  ok(badge === '기록만', '1 결과 없는 줄의 이름표는 「기록만」');
  ok(last === badge, '2 결과 없는 기록의 탭 이름이 줄의 이름표와 같음 — 탭 「' + last + '」 · 이름표 「' + badge + '」');
  ok(r.isTabOf(today) === last && r.isTabOf(old) === last, '3 오늘 남긴 기록 · 예전 기록 모두 그 탭으로 걸러짐');
  ok(r.isTabOf(mi) === '미입차', '4 결과가 있는 이슈는 그대로 결과 탭');
  ok(f(esc, IS, [mi]).tabs.indexOf(last) < 0, '5 결과 없는 기록이 없으면 그 탭은 안 생김');
}
ok(!/'예전 기록'/.test(A), '6 화면에 「예전 기록」 탭 이름이 남아 있지 않음');
ok.end();
