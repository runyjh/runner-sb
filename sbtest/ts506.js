// (S506) 통장 내역: 같은 정산월의 쿠팡 입금이 두 파일로 나뉘어 올라오면 자금 줄 금액이 나중 파일 몫만 남던 것 → 저장된 통장 줄 전체에서 그 정산월 입금을 다시 더함 · 출금 줄은 더하지 않음 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts506.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const row = (key, date, io, amt) => ({ key: key, date: date, time: '10:00:00', io: io, amt: amt, bal: 0, memo: '쿠팡로지스틱스', kind: '이체', bank: '우리', acct4: '1234', bankName: '운영 통장', cat: '쿠팡 입금', ref: '2026-10', status: '자동' });
const save = (rows) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: rows, bankName: '', opt: { learn: false, deposit: true } }) + ")");
const fund = () => s.J("stlRead_('stl_fund').filter(function (x) { return x.month === '2026-10' && x.item === '쿠팡 입금'; }).map(function (x) { return { amt: Number(x.amt), date: String(x.date), done: String(x.done) }; })");
const a = save([row('k1', '2026-11-10', '입금', 30000000)]);
ok(a.ok === true && fund().length === 1 && fund()[0].amt === 30000000, '1 첫 파일: 1차 입금 3,000만 (' + JSON.stringify(fund()) + (a.msg || '') + ')');
const b = save([row('k2', '2026-12-02', '입금', 5000000)]);
ok(b.ok === true && fund().length === 1 && fund()[0].amt === 35000000 && fund()[0].date === '2026-12-02', '2 두 번째 파일(다른 달 거래)의 2차 입금 500만 → 합계 3,500만 · 날짜는 마지막 입금일 (' + JSON.stringify(fund()) + ')');
const c = save([row('k2', '2026-12-02', '입금', 5000000)]);
ok(fund()[0].amt === 35000000, '3 같은 파일을 다시 올려도 두 번 더하지 않음 (' + fund()[0].amt + ')');
const d = save([row('k3', '2026-12-03', '출금', 700000)]);
ok(d.ok === true && fund()[0].amt === 35000000, '4 출금 줄을 「쿠팡 입금」으로 골라도 더하지 않음 (' + fund()[0].amt + ')');
ok.end();
