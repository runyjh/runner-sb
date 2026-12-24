// (S969) 노선 이관 뒤에 이관 전 날짜를 보면 새 번호로 견주던 것: 이슈 「노선 수행률」 · 이슈 창의 뺀 노선 단추
//  사용: node sbtest/ts969.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const F = require('./_fakedom.js');
const src = fs.readFileSync(path.join(__dirname, 'ts867.js'), 'utf8'); // 준비(world)는 ts867 과 같음 — 기사만 바꿔 끼움
eval(src.slice(src.indexOf('const F = '), src.indexOf('// 1 2회전')).replace("const F = require('./_fakedom.js'), ok", 'var ok').replace(/^const /gm, 'var ').replace("drivers: [{ id: 'd1', name: '기사0', campId: 'c1', camp: '가캠프', baseRoute: '410A' }]", 'drivers: DRV'));
var DRV, camps = [{ id: 'c1', rot: 'D1,D2' }, { id: 'c2', rot: 'D1,D2,F3' }];
const rc = (d, w, f, t) => ({ d, w, f, t }), cutIss = (date, cut) => ({ driverId: 'd1', date, end: '', result: '물량조율', sub: '', kind: '물량조율', cut });
const base = { id: 'd1', name: '기사0', campId: 'c1', camp: '가캠프' };
// 1 번호만 바뀐 이관 (12-06 적용됨): 앞뒤 날짜의 뺀 노선이 모두 세어짐
DRV = [Object.assign({ baseRoute: '510AB', rc: [rc('2026-12-06', 0, ['c1', '가캠프', '410AB'], ['c1', '가캠프', '510AB'])] }, base)];
let w = world(camps, [cutIss('2026-12-03', '410B'), cutIss('2026-12-08', '510B')]);
ok(w.plan === 40 && w.lost === 4, '1 이관 전 410B · 이관 뒤 510B 를 뺀 것 모두 셈 (계획 ' + w.plan + ' · 뺀 ' + w.lost + ')');
// 2 노선 수 · 캠프가 바뀐 노선 변경: 날짜마다 그날 노선 · 그날 캠프 회전
DRV = [Object.assign({}, base, { campId: 'c2', camp: '나캠프', baseRoute: '510AB', rc: [rc('2026-12-06', 0, ['c1', '가캠프', '410A'], ['c2', '나캠프', '510AB'])] })];
w = world(camps, [{ driverId: 'd1', date: '2026-12-05', end: '2026-12-06', result: '미입차', sub: '', kind: '질병', cut: '' }]);
ok(w.plan === 5 * 2 + 5 * 6 && w.lost === 2 + 6, '2 앞 5일 2회전 · 뒤 5일 6회전 (계획 ' + w.plan + ' · 뺀 ' + w.lost + ')');
// 3 아직 적용 안 된 예약은 지난 날짜에 영향 없음
DRV = [Object.assign({ baseRoute: '410AB', rc: [rc('2027-01-05', 1, ['c1', '가캠프', '410AB'], ['c1', '가캠프', '510AB'])] }, base)];
w = world(camps, [cutIss('2026-12-03', '410B')]);
ok(w.plan === 40 && w.lost === 2, '3 예약만 있으면 그대로 (계획 ' + w.plan + ' · 뺀 ' + w.lost + ')');
// 4 그날 노선 고르기 (서버 rcAt_ 과 같은 규칙)
const D = F.dom(), at = F.fnSrc(adm, 'function isDrvAt(');
ok(!!at, '4 그날 노선 함수가 있음');
if (at) {
  const B = { IS: { today: '2026-12-10' }, Object, Date, out: null, d: { id: 'x', campId: 'c', camp: '다', baseRoute: 'B', rc: [rc('2026-12-06', 0, ['c', '다', 'A'], ['c', '다', 'B']), rc('2026-12-20', 1, ['c', '다', 'B'], ['c', '다', 'C'])] } };
  F.run(at + "\nscope.out = ['2026-12-01', '2026-12-06', '2026-12-10', '2026-12-19', '2026-12-20'].map((q) => isDrvAt(scope.d, q).baseRoute).join('');", B);
  ok(B.out === 'ABBBC', '5 이관 전 A · 이관 뒤 B · 예약일부터 C (' + B.out + ')');
}
ok.end();
