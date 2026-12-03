// (S508) 자금배분 「가불금 상환」: 지급 통장이 없는 가불 상환이 있고 배분 설정 「가불금 상환」에 통장을 적어 두면 그 줄 금액이 비어 「나간 돈 합계」 · 유보금이 틀리던 것 (금액을 통장 이름으로 찾음 → 원래 묶음 이름으로) (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts508.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const run = (bank, allocBank) => s.J("(function () { stlAppend_('stl_advance', [{ name: '기사0', acct: 'd1', date: '2026-11-01', amt: '300000', due: '2026-11-20', paid: '', memo: '', bank: '" + bank + "' }]); var rows = stlRead_('stl_advance'); var rw = rows[rows.length - 1]._row; stlAllocRows_ = function () { return { '가불금 상환': { bank: '" + allocBank + "' } }; }; stlResult_ = function () { return { summary: { total: { net: 1000000 }, company: { invTotal: 5000000 }, drivers: [], dates: {}, advAuto: [{ row: rw, amt: 120000 }] }, slips: {} }; }; var f = stlFund_('2026-11'); var it = (f.items || []).filter(function (x) { return String(x.key).indexOf('advance|') === 0; }); return it.map(function (x) { return { key: x.key, plan: x.plan, amt: x.amt, bank: x.bank }; }); })()");
const a = run('', '세금 통장');
ok(a.length === 1 && a[0].bank === '세금 통장' && a[0].plan === 120000, '1 지급 통장 없는 가불 상환 → 배분 설정의 통장으로 한 줄 (' + JSON.stringify(a) + ')');
ok(a[0] && a[0].amt === 120000, '2 그 줄의 금액 = 이 달 공제한 상환금 120,000 (' + (a[0] && a[0].amt) + ')');
const b = run('운영 통장', '세금 통장').filter((x) => x.bank === '운영 통장');
ok(b.length === 1 && b[0].amt === 120000 && b[0].plan === 120000, '3 지급 통장을 적은 가불은 예전 그대로 (' + JSON.stringify(b) + ')');
ok.end();
