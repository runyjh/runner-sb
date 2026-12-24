// S927: 산재·고용 신고 설정 저장 — 뒤 칸 검사에서 막히면 앞 칸(직종부호 · 관리번호 · 양식)만 저장되던 것
const { start } = require('./_srvmini.js');
const { g, ev, tok, J } = start(process.argv[2], '2026-12-01T17:00:00+09:00');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const call = (fn, args) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify({ fn, args }) } }).getContent());
const cur = () => { ev("cache_().remove('appset'); 1"); return J("(function(){var s=appSet_();return [s.insJobCode||'',s.insBizMgmtNo||'',(s.insTpl||'').length,(s.insEnrolled||'').length,s.insMerge||'']})()"); };
const tplOk = { file: 'x.xlsx', sheet: 's', h: 1, head: ['a', 'b'], top: [['c']] };
const tplBig = { file: 'x.xlsx', sheet: 's', h: 1, head: ['a'], top: Array.from({ length: 20 }, () => Array.from({ length: 60 }, () => '가'.repeat(60))) };
// 1) 정상 저장
let r = call('adm_insRepCfg', [tok, { jobCode: '944', bizMgmtNo: '111-11-11111-0' }]);
ok(r.ok, '1 정상 저장'); let c = cur(); ok(c[0] === '944' && c[1] === '111-11-11111-0', '1 값');
// 2) 양식이 너무 김 → 직종부호 · 관리번호도 그대로
r = call('adm_insRepCfg', [tok, { jobCode: '945', bizMgmtNo: '222-22-22222-0', tpl: tplBig }]);
ok(!r.ok && /너무 깁니다/.test(r.msg), '2 막힘'); c = cur();
ok(c[0] === '944', '2 직종부호 그대로 (' + c[0] + ')'); ok(c[1] === '111-11-11111-0', '2 관리번호 그대로 (' + c[1] + ')'); ok(c[2] === 0, '2 양식 없음');
// 3) 성명이 너무 많음 → 양식도 저장 안 됨
const names = Array.from({ length: 2000 }, (_, i) => String(10000 + i) + '가나다라마바사아자차카타파하'.repeat(2)), info = {};
names.forEach((n) => { info[n] = { kind: '산재고용보험둘다', start: '20260101' }; });
r = call('adm_insRepCfg', [tok, { jobCode: '945', tpl: tplOk, enrolled: { file: 'x.xlsx', names, info } }]);
ok(!r.ok && /너무 많습니다/.test(r.msg), '3 막힘 ' + JSON.stringify(r).slice(0, 80)); c = cur();
ok(c[0] === '944', '3 직종부호 그대로 (' + c[0] + ')'); ok(c[2] === 0, '3 양식 저장 안 됨 (' + c[2] + ')');
// 4) 합치기 검사에서 막힘 → 앞 칸 그대로
r = call('adm_insRepCfg', [tok, { jobCode: '945', merge: { child: 'a1', parent: 'a1' } }]);
ok(!r.ok, '4 막힘'); c = cur(); ok(c[0] === '944', '4 직종부호 그대로 (' + c[0] + ')');
// 5) 모두 통과하면 한꺼번에 저장 (예전과 같음)
r = call('adm_insRepCfg', [tok, { jobCode: '945', bizMgmtNo: '333-33-33333-0', tpl: tplOk, enrolled: { file: 'x.xlsx', names: ['기사0'], info: {} }, merge: { child: 'a1', parent: 'a2' } }]);
ok(r.ok && r.cfg && r.cfg.jobCode === '945' && r.cfg.tpl && r.cfg.tpl.file === 'x.xlsx', '5 저장'); c = cur();
ok(c[0] === '945' && c[1] === '333-33-33333-0' && c[2] > 0 && c[3] > 0 && /a1/.test(c[4]), '5 값 ' + JSON.stringify(c));
r = call('adm_insRepCfg', [tok, { tpl: null }]); ok(r.ok && !r.cfg.tpl, '6 양식 지우기');
console.log(bad ? 'FAILED ' + bad : 'ok ts927'); process.exit(bad ? 1 : 0);
