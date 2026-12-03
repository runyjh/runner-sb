// (S505) 원청단가 협상안: 한 번 반영한 협상안을 고쳐 「그날 새벽 자동 반영」으로 다시 저장하면 「예약」이라고 뜨지만 반영되지 않던 것 → 다시 예약하면 예전 「반영 완료」 표시를 지우고 그날 반영 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts505.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
s.J("adm_priceSave(" + T + ", '" + C1 + "', [{ num: '200', level: 2, value: 'A', p1: '1000', p2: '900', p3: '', p4: '', p5: '' }])");
const p1 = () => s.J("String(readAll_(SH.PRICES)[0].p1)"), meta = () => s.J("negoMeta_('2027')");
const save = (np, m) => s.J("adm_negoSave(" + T + ", '2027', [{ campId: '" + C1 + "', num: '200', level: 2, value: 'A', newP1: '" + np + "', fee: '' }], " + JSON.stringify(m) + ")");
const a = save('1100', { start: '2026-12-01', auto: true });
ok(a.ok === true && meta().auto === true && !meta().appliedAt, '1 자동 반영 예약 (' + JSON.stringify(meta()) + (a.msg || '') + ')');
s.ev("negoAutoApply_(); 1");
ok(p1() === '1100' && !!meta().appliedAt && meta().auto === false, '2 시작일 새벽에 반영 → 원청단가 1,100 · 반영 완료 (' + p1() + ')');
const b = save('1200', { start: '2026-12-01', auto: true });
ok(b.ok === true && meta().auto === true && !meta().appliedAt, '3 고쳐서 다시 예약하면 「반영 완료」 표시가 지워지고 예약 상태 (' + JSON.stringify(meta()) + ')');
s.ev("negoAutoApply_(); 1");
ok(p1() === '1200' && !!meta().appliedAt, '4 다시 예약한 협상안이 그날 반영됨 → 1,200 (' + p1() + ')');
const c = save('1300', { start: '2026-12-01', auto: false });
s.ev("negoAutoApply_(); 1");
ok(c.ok === true && p1() === '1200' && !!meta().appliedAt, '5 자동 반영을 안 켜고 저장만 하면 예전처럼 단가표는 그대로 · 반영 완료 표시도 그대로 (' + p1() + ')');
ok.end();
