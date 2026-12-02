// (S463) 통장 내역 저장 → 「기사 정산」 줄이 입금확인에 자동 체크될 때, 입금확인 표(stl_pay)의 계산서 대조 결과(계산서 발행 · 홈택스 합계 · 작성일자 · 승인번호)가 표 전체에서 지워짐
//  (표 전체를 다시 쓰면서 6칸만 넘겨 나머지 칸이 빈칸이 됨) → 읽은 칸을 모두 그대로 넘김
//  사용: node sbtest/ts463.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const base = { bank: '우리', acct4: '6789', bankName: '', time: '10:00:00', bal: 0, kind: '' };
const save = (list, opt) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: list, bankName: '', opt: Object.assign({ learn: false }, opt || {}) }) + ")");
const pay = () => s.J("stlRead_('stl_pay').map(function (x) { return { month: x.month, acct: x.acct, checked: x.checked, date: x.date, memo: x.memo, inv: x.inv, invAmt: x.invAmt, invDate: x.invDate, invNo: x.invNo }; })");
// 계산서 대조가 끝난 줄 둘(같은 달 · 다른 달) + 아직 입금 체크 안 된 상태
s.ev("stlAppend_('stl_pay', [{ month: '2026-10', acct: 'd1', name: '기사0', checked: '', date: '', memo: '', inv: '완료', invAmt: '300000', invDate: '2026-11-05', invNo: 'A-111' }, { month: '2026-10', acct: 'd2', name: '기사1', checked: 'Y', date: '2026-11-11', memo: '손으로', inv: '금액다름', invAmt: '123', invDate: '2026-11-06', invNo: 'B-222' }, { month: '2026-09', acct: 'd1', name: '기사0', checked: 'Y', date: '2026-10-12', memo: '', inv: '완료', invAmt: '500', invDate: '2026-10-05', invNo: 'C-333' }]); 1");
ok(pay().length === 3 && pay()[0].invNo === 'A-111', '바탕: 계산서 대조가 든 입금확인 3줄');
const c = Object.assign({}, base, { key: 'k-c', date: '2026-11-12', io: '출금', amt: 300000, memo: '기사0', cat: '기사 정산', ref: '2026-10|d1', refName: '기사0 2026년 10월 정산', status: '자동' });
const d = Object.assign({}, base, { key: 'k-d', date: '2026-11-12', io: '출금', amt: 200000, memo: '기사2', cat: '기사 정산', ref: '2026-10|d3', refName: '기사2 2026년 10월 정산', status: '자동' });
const r = save([c, d], { payCheck: true }); ok(r.ok && r.pay === 2, '통장 내역 저장 → 입금 자동 체크 2건 — ' + JSON.stringify(r));
const p = pay(), by = (m, a) => p.filter((x) => x.month === m && x.acct === a)[0] || {};
ok(by('2026-10', 'd1').checked === 'Y' && by('2026-10', 'd1').date === '2026-11-12' && by('2026-10', 'd1').memo === '통장 내역 자동', '그 기사 줄에 입금 체크 · 날짜 · 메모');
ok(by('2026-10', 'd1').inv === '완료' && by('2026-10', 'd1').invAmt === '300000' && by('2026-10', 'd1').invDate === '2026-11-05' && by('2026-10', 'd1').invNo === 'A-111', '체크된 줄의 계산서 대조 결과가 남음 — ' + JSON.stringify(by('2026-10', 'd1')));
ok(by('2026-10', 'd2').inv === '금액다름' && by('2026-10', 'd2').invNo === 'B-222' && by('2026-10', 'd2').memo === '손으로', '같은 달 다른 기사 줄도 그대로 — ' + JSON.stringify(by('2026-10', 'd2')));
ok(by('2026-09', 'd1').inv === '완료' && by('2026-09', 'd1').invNo === 'C-333', '다른 달 줄도 그대로 — ' + JSON.stringify(by('2026-09', 'd1')));
ok(by('2026-10', 'd3').checked === 'Y' && !by('2026-10', 'd3').inv && !by('2026-10', 'd3').invNo, '새로 생긴 줄은 계산서 칸이 빈칸');
ok(p.length === 4, '줄 수 4');
ok.end();
