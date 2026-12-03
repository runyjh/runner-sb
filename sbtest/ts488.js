// (S488) 기사앱 내 스케줄 › 그날 카드의 [이 날 품앗이 맡기기] 단추는 「오늘 이후 · 내가 출근하는 날」에만 보임 (S163)
//  근무일 규칙(2026-11-12 · 서버 schWorkDay_ = 기사앱 schWork · SCH_OFFV): 휴무 · 휴가 · 병가 · 퇴사 · 미입차 · 노쇼 · 용차는 근무 아님
//  예전: 단추 쪽 목록에만 「용차」가 빠져, 사무실이 용차를 부른 날(기사앱에는 「용차」로 보임)에도 맡기기 단추가 보였음
//   (화면으로 재현: 「용차 201A」 날 → 단추 → 일감 주기 화면에 그날 · 201A 가 채워짐 → 용차가 뛰는 노선을 품앗이로 또 올릴 수 있음)
//  사용: node sbtest/ts488.js <runner-allinone 폴더>
const D = require('./_fakedom.js'), ok = D.report();
const X = D.read(process.argv[2], 'Index.html');
const src = D.fnSrc(X, 'function pmGiveBtn(r, d) {');
ok(!!src, '0 단추 그리는 함수를 찾음');
const scope = { menuBlocked: () => false, pmPostOn: true, escH: (x) => String(x), PMI: '' };
try { D.run(src + '; scope.pmGiveBtn = pmGiveBtn;', scope); } catch (e) { ok(false, '0-1 조각을 돌리지 못함 — ' + e); }
const btn = (cell, d) => (scope.pmGiveBtn ? scope.pmGiveBtn({ today: '2026-12-03', cells: { [d || '2026-12-08']: cell } }, d || '2026-12-08') : 'ERR');
ok(/data-pmgive="2026-12-08"/.test(btn('200A')), '1 출근하는 날(노선)은 단추가 보임');
ok(/data-pmgive/.test(btn('출근')), '2 「출근」 칸도 보임');
ok(/data-pmgive/.test(btn('인천7 300A')), '3 다른 캠프로 가는 날도 보임');
ok(btn('용차 201A') === '', '4 「용차 201A」 날은 단추 없음 — 나온 것: ' + btn('용차 201A').slice(0, 40));
ok(btn('용차 히어로 (청구없음)') === '', '5 「용차 업체」 날도 단추 없음');
['휴무', '휴가', '병가', '미입차', '노쇼', '퇴사'].forEach((v, i) => ok(btn(v) === '', (6 + i) + ' 「' + v + '」 날은 예전처럼 단추 없음'));
ok(btn('200A', '2026-12-02') === '' && btn('', '2026-12-08') === '', '12 지난 날 · 빈칸은 예전처럼 단추 없음');
ok.end();
