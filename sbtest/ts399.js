// (S399) 통장 내역: 쿠팡 입금은 금액이 계산과 크게 달라도(「차이 큼 — 정산월 확인」) 상태가 「자동」이라 「확인 필요」에 안 나옴 → 금액이 맞을 때(차이 2% 또는 1,000원 안)만 「자동」
//  사용: node sbtest/ts399.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const c = (amt) => s.J("bkClassify_({ memo: '쿠팡로지스틱스', io: '입금', amt: " + amt + ", date: '2026-11-10', kind: '' }, { rules: {}, staff: {}, names: {}, nets: {}, deposits: { '2026-10': 10000000 }, owner: '' })");
let o = c(10000000); ok(o.cat === '쿠팡 입금' && o.status === '자동' && o.ref === '2026-10', '금액이 같으면 「자동」 · 10월 정산');
o = c(9850000); ok(o.status === '자동', '차이 2% 안이면 「자동」');
o = c(7000000); ok(o.status === '확인' && /차이 큼/.test(o.hint) && o.ref === '2026-10', '크게 다르면 「확인」(정산월 짐작은 그대로) — ' + o.status + ' · ' + o.hint);
o = s.J("bkClassify_({ memo: '쿠팡로지스틱스', io: '입금', amt: 5000000, date: '2026-11-10', kind: '' }, { rules: {}, staff: {}, names: {}, nets: {}, deposits: {}, owner: '' })");
ok(o.status === '확인' && /정산 계산 없음/.test(o.hint), '정산 계산이 없으면 「확인」');
ok.end();
