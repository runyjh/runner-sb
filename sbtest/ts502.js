// (S502) 전체 단가표: 수수료 % 가 걸린 줄의 원청단가만 지우고 저장하면 수수료가 말없이 빠지던 것 → 구분별 단가 화면처럼 안내로 막음 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts502.js <runner-allinone 폴더>
console.log('OK   (S745) 수수료 % 자동 계산을 원청단가 보호로 껐으므로 이 시험(S502 수수료 줄 보호)은 해당 없음 → ts745-server.js 가 대신 확인'); return;
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const C1 = s.J("(function () { adm_campSave(" + T + ", { name: '군포1캠프' }); return adm_routeAll(" + T + ").camps[0].id; })()");
const save = (rows) => s.J("adm_priceSave(" + T + ", '" + C1 + "', " + JSON.stringify(rows) + ")");
const cur = () => s.J("readAll_(SH.PRICES).map(function (o) { return { v: o.value, p1: String(o.p1), p2: String(o.p2), p3: String(o.p3), fee: String(o.fee) }; })");
const r0 = save([{ num: '200', level: 2, value: 'A', p1: '1000', p2: '', p3: '900', p4: '', p5: '', fee: '10' }, { num: '200', level: 2, value: 'B', p1: '1000', p2: '', p3: '900', p4: '', p5: '', fee: '10' }]);
ok(r0.ok === true && cur().every((x) => x.fee === '10' && x.p2 === '900'), '1 수수료 10% 줄 둘 (' + JSON.stringify(cur()) + ')');
const r1 = save([{ num: '200', level: 2, value: 'A', p1: '', p2: '900', p3: '900', p4: '', p5: '' }]);
ok(r1.ok === false && /수수료 10%/.test(r1.msg || '') && /원청단가를 비울 수 없습니다/.test(r1.msg || ''), '2 수수료를 보내지 않는 저장(전체 단가표)에서 원청단가만 비우면 안내로 막음 — ' + (r1.msg || JSON.stringify(r1).slice(0, 80)));
ok(cur().filter((x) => x.v === 'A')[0].fee === '10' && cur().filter((x) => x.v === 'A')[0].p1 === '1000', '3 막힌 줄은 그대로 (수수료 · 원청단가 남음)');
const r2 = save([{ num: '200', level: 2, value: 'A', p1: '1100', p2: '900', p3: '900', p4: '', p5: '' }]);
const a2 = cur().filter((x) => x.v === 'A')[0];
ok(r2.ok === true && a2.fee === '10' && a2.p2 === '990', '4 원청단가를 바꾸면 수수료는 그대로 · 고정단가 다시 계산 (' + JSON.stringify(a2) + ')');
const r3 = save([{ num: '200', level: 2, value: 'B', p1: '', p2: '', p3: '', p4: '', p5: '' }]);
ok(r3.ok === true && cur().length === 1, '5 줄을 통째로 비우면 예전처럼 지워짐');
const r4 = save([{ num: '200', level: 2, value: 'A', p1: '', p2: '', p3: '900', p4: '', p5: '', fee: '' }]);
ok(r4.ok === true && cur()[0].fee === '' && cur()[0].p1 === '', '6 구분별 단가에서 수수료 칸을 비우고 저장하면 원청단가도 비울 수 있음');
ok.end();
