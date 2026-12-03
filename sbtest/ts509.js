// (S509) 월별 손익: 고정 운영비에 「세금 납부 (손익 제외)」 · 「산재·고용 납부 (손익 제외)」 분류로 적은 줄이 순이익에서 빠지던 것 → 지출 기록과 같이 손익에서 제외하고 「세금 · 보험 납부」 기록으로만 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts509.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const pnl = () => s.J("(function () { var o = stlPnl_('2026-11', { total: {}, company: {}, drivers: [{}] }); return { fixed: o.fixed, fixedN: o.fixedN, cost: o.cost, taxPaid: o.taxPaid, byCat: o.byCat }; })()");
s.ev("stlAppend_('stl_cost', [{ cat: '임차료', name: '사무실', amt: '1000000', proof: '', bank: '', day: '', from: '2026-01', to: '', memo: '' }]); 1");
const p0 = pnl();
s.ev("stlAppend_('stl_cost', [{ cat: STL_NOPNL_CATS[0], name: '부가세 분납', amt: '500000', proof: '', bank: '', day: '', from: '2026-01', to: '', memo: '' }, { cat: STL_NOPNL_CATS[1], name: '공단 납부', amt: '300000', proof: '', bank: '', day: '', from: '2026-01', to: '', memo: '' }]); 1");
const p1 = pnl();
ok(p0.fixed === 1000000 && p0.taxPaid === 0, '1 보통 고정 운영비는 비용 (' + JSON.stringify(p0).slice(0, 110) + ')');
ok(p1.fixed === p0.fixed && p1.cost === p0.cost, '2 「손익 제외」 분류의 고정 운영비는 비용에 안 들어감 (' + p1.fixed + ' · ' + p1.cost + ')');
ok(p1.taxPaid === 800000, '3 대신 「세금 · 보험 납부」 기록에 더해짐 (' + p1.taxPaid + ')');
ok(!Object.keys(p1.byCat || {}).some((k) => /손익 제외/.test(k)), '4 분류별 비용에도 안 나옴');
s.ev("stlAppend_('stl_expense', [{ month: '2026-11', date: '2026-11-10', cat: STL_NOPNL_CATS[0], name: '원천세', vendor: '', amt: '100000', proof: '', bank: '', memo: '' }]); 1");
ok(pnl().taxPaid === 900000 && pnl().cost === p0.cost, '5 지출 기록의 같은 분류와 합쳐짐 (' + pnl().taxPaid + ')');
ok.end();
