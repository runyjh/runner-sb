// (S464) 통장 잔액: 고정 운영비 결제일 칸에 「매월 20일」처럼 글자가 섞이면 매달 1일에 빠진 것으로 계산 (숫자로만 읽어 0 → 1일)
//  세무자료 내보내기는 같은 칸에서 숫자만 뽑아 20일로 씀 → 잔액 쪽도 숫자만 뽑아 읽음 (숫자가 없으면 예전처럼 1일)
//  사용: node sbtest/ts464.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-02T10:00:00+09:00');
const T = JSON.stringify(s.tok);
const bank = s.J("stlBanks_().map(function (b) { return b.name; })")[0];
ok(!!bank, '통장 목록에 기본 통장이 있음 — ' + bank);
const row = (name, day) => ({ cat: '사무실', name: name, amt: '550000', proof: '', bank: bank, day: day, from: '2026-11', to: '', memo: '' });
const r = s.J("adm_stlTableSave(" + T + ", 'cost', '2026-11', " + JSON.stringify([row('임대료', '매월 20일'), row('통신비', '20'), row('보험', '15일'), row('기타', '말일'), row('관리비', '')]) + ", '')");
ok(r.ok, '고정 운영비 저장 — ' + (r.msg || ''));
const mv = s.J("stlBankMoves_().moves.filter(function (x) { return x.kind === '고정비'; }).map(function (x) { return { date: x.date, memo: x.text }; })");
const of = (n) => mv.filter((x) => x.memo.indexOf(n) >= 0).map((x) => x.date).sort().join(',');
ok(of('통신비') === '2026-11-20', '결제일 「20」: 11-20 한 번 (12-20 은 아직) — ' + of('통신비'));
ok(of('임대료') === '2026-11-20', '결제일 「매월 20일」도 11-20 한 번 — ' + of('임대료'));
ok(of('보험') === '2026-11-15', '결제일 「15일」: 11-15 — ' + of('보험'));
ok(of('기타') === '2026-11-01,2026-12-01', '숫자가 없는 「말일」은 예전처럼 1일 — ' + of('기타'));
ok(of('관리비') === '2026-11-01,2026-12-01', '빈칸도 예전처럼 1일 — ' + of('관리비'));
ok.end();
