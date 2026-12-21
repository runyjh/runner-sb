// (S863) 기사앱: 일감 주기 칸을 한 번 연 뒤 내 일감 [수정]을 열면 코드 고르기 단추 대신 「그날 내 노선 전체를 한 번에 맡깁니다」 상자가 남던 것
//   (양식 채우기가 「내 노선 맡기기」 표시(PMG)가 남은 채 먼저 그리고, 그 뒤 표시만 끄고 다시 안 그림) → 끌 때 다시 그림
//  사용: node sbtest/ts863.js <runner-allinone 폴더>
const F = require('./_fakedom.js'), ok = F.report();
const idx = F.read(process.argv[2] || 'runyjh/runner-allinone', 'Index.html');
const a = idx.indexOf('  function pmGiveMode(on, preDate) {'), b = idx.indexOf("$('#pfDaySel').innerHTML = '<option value=\"\">불러오는 중", a);
ok(a > 0 && b > a && b - a < 1500, '「내 노선 맡기기」 켜고 끄는 코드를 찾음');
const paint = F.fnSrc(idx, 'function rpkPaint() {');
ok(/if \(PMG\) \{/.test(paint), '코드 고르기는 PMG 가 켜져 있으면 잠긴 상자를 그림');
const D = F.dom(); let n = 0, seen = null;
const B = { $: D.$, n: 0, seen: 1 };
F.run('let PMG = { days: [] }; const rpkPaint = () => { scope.n = scope.n + 1; scope.seen = PMG; };' + idx.slice(a, b) + '}\nscope.mode = pmGiveMode; scope.pmg = () => PMG;', B);
B.mode(false);
ok(B.pmg() === null, '수정 화면: 「내 노선 맡기기」 표시가 꺼짐');
ok(B.n === 1 && B.seen === null, '표시를 끈 뒤 코드 고르기를 다시 그림 (다시 그린 횟수 ' + (B.n || 0) + ')');
ok.end();
