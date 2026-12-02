// (S457) 기사앱: 마이페이지 · 품앗이 메뉴를 끄거나(준비 중) 퇴사 처리된 기사인데, 「내 정보 수정」 · 품앗이 「빠른 올리기」 화면은 끈 메뉴 화면으로 치지 않아
//  ① 그 화면을 보던 중이면 홈으로 안 돌아가고 ② 앱을 다시 열면 「준비 중」 창과 함께 내 정보 수정 화면이 그대로 열리던 것 → 두 화면도 그 메뉴 화면으로 (S232 와 같은 규칙)
//  사용: node sbtest/ts457.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const mv = D.line(X, /\n  const MENU_VIEW = \{[^\n]*\n/);
const src = mv + "\n  let MENU_OFF = [];\n" + D.fnSrc(X, '  function menuBlocked(k, silent) {') + '\n' + D.fnSrc(X, '  function restoreView(v) {') + '\n; scope.restoreView = restoreView; scope.MENU_VIEW = MENU_VIEW; scope.setOff = (l) => { MENU_OFF = l; }; scope.blocked = (v) => menuBlocked(MENU_VIEW[v], true);';
const dom = D.dom(), opened = [];
const base = { $: dom.$, openMyPage: () => opened.push('mypage'), openMyEdit: () => opened.push('myedit'), show: (v) => opened.push('show:' + v), ssGet: () => '' };
D.run(src, base);
ok(base.MENU_VIEW.myedit === 'my' && base.MENU_VIEW.pmquick === 'pm', '1 내 정보 수정 = 마이페이지 · 빠른 올리기 = 품앗이 화면으로 침');
base.setOff(['my']);
ok(base.blocked('myedit') === true && base.blocked('myinfo') === true, '2 마이페이지를 끄면 내 정보 수정도 끈 화면 (보던 중이면 홈으로)');
const r = base.restoreView('myedit');
ok(r === false && opened.length === 0, '3 앱을 다시 열어도 내 정보 수정 화면을 다시 열지 않음 — 연 것: ' + JSON.stringify(opened));
base.setOff(['pm']);
ok(base.blocked('pmquick') === true && base.blocked('myedit') === false, '4 품앗이를 끄면 빠른 올리기도 끈 화면 · 마이페이지 쪽은 그대로');
base.setOff(['sched', 'pm', 'my', 'left']);
ok(base.blocked('myedit') === true && base.blocked('pmquick') === true && base.blocked('settle') === false, '5 퇴사 처리된 기사: 내 정보 수정 · 빠른 올리기는 막고 정산서는 그대로');
base.setOff([]); opened.length = 0;
ok(base.restoreView('myedit') === true && opened.join() === 'mypage,myedit' && base.blocked('changepw') === false, '6 켜져 있으면 예전 그대로 다시 열림 · 비밀번호 변경은 메뉴와 상관없음');
ok.end();
