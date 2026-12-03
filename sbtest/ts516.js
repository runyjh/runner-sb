// (S516) 메일 자동 수집의 피크 예상 물량: 캠프 칸이 빈 묶음(Total · 204_A …)을 관리자앱(S146)처럼 노선으로 캠프를 찾아 저장
//  (예전: 바로 위 캠프의 물량으로 저장되거나 통째로 빠짐 → 손으로 다시 올려야 했음)
//  사용: node sbtest/ts516.js <runner-allinone 폴더>
const { start, report } = require('./_srvmini.js');
const ok = report();
const T = start(process.argv[2], '2026-12-20T17:00:00+09:00');
['군포1캠프', 'F_삼성1캠프', '수원1캠프'].forEach((n) => T.g.adm_campSave(T.tok, { name: n }));
const C = {}; JSON.parse(JSON.stringify(T.g.adm_routeAll(T.tok))).camps.forEach((c) => { C[c.name] = c.id; });
[['군포1캠프', '212AB'], ['F_삼성1캠프', '204AB'], ['F_삼성1캠프', '205A'], ['수원1캠프', '205CD']].forEach((x) => { const r = T.g.adm_routeSave(T.tok, { campId: C[x[0]], code: x[1] }); if (!r.ok) console.log('노선 만들기 실패', x, r.msg); });
const days = ['1/3', '1/4', '1/5'];
const sheet = (rows) => [{ name: 'Peak', rows: [['Peak Demand'], ['Wave', '캠프', 'Route'].concat(days)].concat(rows) }];
const run = (name, rows) => T.J("(function () { var sheets = " + JSON.stringify(sheet(rows)) + ", name = " + JSON.stringify(name) + "; var U = mailDetect_(sheets, name); _sysAdmin = { token: '\\u0000sysT', a: { name: '메일 자동수집', loginId: 'mail', status: AST.ACTIVE } }; _upNeed = false; var r; try { r = U ? mailSave_(U, name, sheets, {}) : { none: 1 }; } catch (e) { r = { err: String(e && e.message || e) }; } var need = _upNeed; _sysAdmin = null; return { kind: U && U.kind, r: r, need: need, pk: readAll_(SH.RPK).filter(function (o) { return o.key; }).map(function (o) { return o.camp + ' ' + o.code + ' ' + o.date + ' ' + o.qty; }).sort() }; })()");
// 1) 군포1 묶음 아래에 캠프 칸이 빈 F_삼성1 묶음 (Total · 204_A · 204_B · 205_A)
let x = run('러너_Peak_Demand_202701월.xlsx', [['야간', '군포1', 'Total', 300, 310, 320], ['야간', '', '212_A', 150, 155, 160], ['야간', '', '212_B', 150, 155, 160], ['주간', '', 'Total', 90, 91, 92], ['주간', '', '204_A', 30, 31, 32], ['주간', '', '204_B', 30, 30, 30], ['주간', '', '205_A', 30, 30, 30]]);
const of = (camp) => x.pk.filter((s) => s.indexOf(camp + ' ') === 0);
ok(x.kind === 'pk' && x.r.status === '저장', '1 피크 파일로 읽고 저장 (' + JSON.stringify(x.r.err || x.r.status) + ')');
ok(of('F_삼성1').length === 12 && of('F_삼성1').indexOf('F_삼성1 204A 2027-01-03 30') >= 0, '2 캠프 칸이 빈 묶음 → 노선으로 찾아 F_삼성1 로 저장 (' + of('F_삼성1').length + '줄)');
ok(of('군포1').length === 9 && !of('군포1').some((s) => /204|205/.test(s)) && of('군포1').indexOf('군포1 TOTAL 2027-01-03 300') >= 0, '3 위 캠프(군포1)에는 제 노선 · 제 합계만 (' + JSON.stringify(of('군포1').filter((s) => /204|205|TOTAL/.test(s))) + ')');
ok(/F_삼성1/.test(x.r.detail || '') && x.need === false, '4 수집 기록에 「노선으로 찾음: F_삼성1」 (' + x.r.detail + ')');
// 2) 맞는 캠프가 없는 묶음(999_A)은 저장하지 않고 기록에 남김
x = run('러너_Peak_Demand_202701월.xlsx', [['야간', '군포1', 'Total', 300, 310, 320], ['야간', '', '212_A', 150, 155, 160], ['주간', '', 'Total', 5, 5, 5], ['주간', '', '999_A', 5, 5, 5]]);
ok(!x.pk.some((s) => /999/.test(s)) && /못 찾아 뺀 묶음 1개/.test(x.r.detail || '') && x.need === true, '5 맞는 캠프가 없는 묶음은 빼고 「확인할 것 있음」 (' + x.r.detail + ')');
ok(x.pk.indexOf('군포1 TOTAL 2027-01-03 300') >= 0, '6 그때도 위 캠프 합계는 그대로 (빈 묶음의 Total 이 덮지 않음)');
// 3) 캠프 칸이 다 있는 보통 파일은 그대로
x = run('러너_Peak_Demand_202701월.xlsx', [['야간', '수원1', 'Total', 80, 80, 80], ['야간', '수원1', '205_C', 40, 40, 40], ['야간', '', '205_D', 40, 40, 40]]);
ok(of('수원1').length === 9 && of('수원1').indexOf('수원1 205D 2027-01-04 40') >= 0, '7 캠프 이름이 첫 줄에만 있는 묶음(병합 칸)은 예전처럼 그 캠프 (' + of('수원1').length + '줄)');
ok.end();
