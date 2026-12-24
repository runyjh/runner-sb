// (S958) 원청단가 협상안: ① 반영할 수 없는 줄 하나 때문에 앞 캠프만 새 단가로 바뀌고 멈추던 것 ② 저장 뒤 번호가 바뀐(이관) 노선은 새 번호 단가가 그대로이던 것
//  사용: node sbtest/ts958.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const { C1, C2 } = s.J("(function () { adm_campSave(" + T + ", { name: '안양1캠프' }); adm_campSave(" + T + ", { name: '군포1캠프' }); const L = adm_routeAll(" + T + ").camps, f = function (n) { return L.filter(function (c) { return c.name.indexOf(n) === 0; })[0].id; }; return { C1: f('안양1'), C2: f('군포1') }; })()");
['723AB', '527A'].forEach((r) => s.J("adm_routeSave(" + T + ", { campId: '" + C1 + "', code: '" + r + "' })"));
s.J("adm_routeSave(" + T + ", { campId: '" + C2 + "', code: '900A' })");
s.J("adm_priceSave(" + T + ", '" + C1 + "', [{ num: '723', level: 2, value: 'A', p1: '1000', p2: '900' }, { num: '723', level: 3, value: 'B', p1: '1000', p2: '900' }, { num: '527', level: 2, value: 'A', p1: '1000', p2: '900' }])");
const p1 = (camp, num, v) => s.J("(readAll_(SH.PRICES).filter(function (o) { return o.campId === '" + camp + "' && String(o.num) === '" + num + "' && o.value === '" + v + "'; })[0] || {}).p1 || ''");
const row = (c, num, level, value, newP1, fee) => ({ campId: c, num, level, value, newP1: newP1 || '', fee: fee || '' });
const save = (rows, m) => s.J("adm_negoSave(" + T + ", '2027', " + JSON.stringify(rows) + ", " + JSON.stringify(m || { start: '2026-01-01', auto: true }) + ")");
const meta = () => s.J("negoMeta_('2027')"), log = () => s.J("adm_negoLog(" + T + ").rows.length");

let r = save([row(C1, '527', 2, 'A', '1100'), row(C2, '900', 2, 'A', '', '5')]);
ok(r.ok, '1 협상안 저장 (단가표에 원청단가가 없는 900A 는 수수료만)');
r = s.J("adm_negoApply(" + T + ", '2027')");
ok(r.ok && r.n === 1 && r.skipped.length === 1 && /군포1.*900A/.test(r.skipped[0]), '2 반영됨 · 못 넣은 줄은 이름을 알림 (' + JSON.stringify([r.ok, r.msg, r.skipped]) + ')');
ok(p1(C1, '527', 'A') === '1100' && !!meta().appliedAt && log() === 1, '3 단가 · 반영 완료 표시 · 이력이 같이 남음 (' + [p1(C1, '527', 'A'), meta().appliedAt, log()] + ')');

save([row(C1, '527', 2, 'A', '1200'), row(C2, '900', 2, 'A', '', '5')]); s.ev('negoAutoApply_(); 1');
ok(p1(C1, '527', 'A') === '1200' && !!meta().appliedAt, '4 새벽 자동 반영도 나머지는 반영');
ok(/900A/.test(JSON.stringify(s.J('hbItems_()'))), '5 못 넣은 줄은 홈 점검에 보임');
save([row(C2, '900', 2, 'A', '', '5')]); s.ev('negoAutoApply_(); 1');
ok(!meta().appliedAt && /반영할 수 있는 줄이 없습니다/.test(JSON.stringify(s.J('hbItems_()'))), '6 넣을 수 있는 줄이 하나도 없으면 반영 완료로 치지 않고 알림');

save([row(C1, '723', 2, 'A', '1300'), row(C1, '723', 3, 'B', '1310'), row(C1, '527', 2, 'A', '1250')], { start: '', auto: false });
const mv = s.J("adm_rcMove(" + T + ", { fromCampId: '" + C1 + "', fromNum: '723', toCampId: '" + C1 + "', toNum: '209', date: todayText_() }, false)");
s.ev("try { rcTick_(); } catch (e) {} 1");
const on = s.J("rnRoutes_('" + C1 + "')");
ok(mv.ok && on.indexOf('209A') >= 0 && on.indexOf('723A') < 0, '7 723 → 209 이관 적용 (' + (mv.msg || '') + on + ')');
const g = s.J("adm_negoGet(" + T + ", '2027')").rows.map((x) => x.num + x.value).sort().join();
ok(g === '209A,209B,527A', '8 협상안 화면에 새 번호로 나옴 (' + g + ')');
r = s.J("adm_negoApply(" + T + ", '2027')");
ok(p1(C1, '209', 'A') === '1300' && p1(C1, '209', 'B') === '1310' && p1(C1, '527', 'A') === '1250', '9 새 번호 단가가 바뀜 (' + [p1(C1, '209', 'A'), p1(C1, '209', 'B'), p1(C1, '527', 'A'), JSON.stringify(r.skipped)] + ')');
// (S960) 구분이 다르면 그 구분 단가는 그대로 · 앞날 개명은 그날부터
const p1l = (num, v, lv) => s.J("(readAll_(SH.PRICES).filter(function (o) { return o.campId === '" + C1 + "' && String(o.num) === '" + num + "' && o.value === '" + v + "' && normLevel_(o.level) == " + lv + "; })[0] || {}).p1 || ''");
s.J("adm_priceSave(" + T + ", '" + C1 + "', [{ num: '209', level: 3, value: 'A', p1: '1500', p2: '900' }])");
save([row(C1, '723', 2, 'A', '1400'), row(C1, '723', 3, 'A', '1450')], { start: '', auto: false }); s.J("adm_negoApply(" + T + ", '2027')");
ok(p1l('209', 'A', 2) === '1400' && p1l('209', 'A', 3) === '1450', '10 구분이 둘이면 구분마다 새 번호로 (' + [p1l('209', 'A', 2), p1l('209', 'A', 3)] + ')');
save([row(C1, '723', 2, 'A', '1600')], { start: '', auto: false }); s.J("adm_negoApply(" + T + ", '2027')");
ok(p1l('209', 'A', 2) === '1600' && p1l('209', 'A', 3) === '1450', '11 다른 구분 단가는 안 바뀜 (' + [p1l('209', 'A', 2), p1l('209', 'A', 3)] + ')');
// (S961) 새 번호가 단가표에 다른 구분 하나로만 있으면 그 구분으로
s.J("adm_priceSave(" + T + ", '" + C1 + "', [{ num: '209', level: 3, value: 'B', p1: '1000', p2: '900' }])"); save([row(C1, '723', 2, 'B', '1700')], { start: '', auto: false }); s.J("adm_negoApply(" + T + ", '2027')");
ok(p1l('209', 'B', 3) === '1700' && p1l('209', 'B', 2) === '', '12 구분이 바뀐 새 번호는 그 구분 단가가 바뀜 (' + [p1l('209', 'B', 3), p1l('209', 'B', 2)] + ')');
ok.end();
