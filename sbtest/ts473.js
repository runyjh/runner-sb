// (S473) 올인원 설정 › 기사앱 「꺼도 그대로 쓰는 사람」: 넣어 둔 기사가 퇴사 · 정지되면 고르기 목록(승인 · 재직만)에서 빠져 칩에 이름 대신 기사ID 가 보이던 것
//  → 서버가 목록에 없는 사람의 이름 · 지금 상태를 따로 보내고(exNames) 화면은 그것으로 칩을 그림 (목록에 있는 사람 · 지워진 기사는 예전 그대로)
//  사용: node sbtest/ts473.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const D = require('./_fakedom.js'), A = D.read(process.argv[2], 'Admin.html');
const T = JSON.stringify(s.tok);
const ids = s.J("readAll_(SH.DRIVERS).filter(function (x) { return x.id && x.status === ST.ACTIVE; }).slice(0, 3).map(function (x) { return x.id; })");
s.J("adm_appCfgSet(" + T + ", { ex: " + JSON.stringify(ids) + " })");
s.J("(function () { var a = driverById_(" + JSON.stringify(ids[1]) + "); writeFields_(SH.DRIVERS, a._row, { workStatus: '퇴사', leaveDate: '2026-11-20' }); forgetDriver_(a); var b = driverById_(" + JSON.stringify(ids[2]) + "); writeFields_(SH.DRIVERS, b._row, { status: ST.STOPPED }); forgetDriver_(b); return 1; })()");
const r = s.J("adm_appCfg(" + T + ")");
const names = s.J("[" + JSON.stringify(ids[1]) + ", " + JSON.stringify(ids[2]) + "].map(function (id) { return driverById_(id).name; })");
const X = r.exNames || {};
ok(r.ok && r.ex.length === 3, '예외 기사 3명 그대로');
ok(X[ids[1]] === names[0] + ' · 퇴사', '퇴사한 기사: 이름 · 퇴사 — ' + JSON.stringify(X[ids[1]]));
ok(X[ids[2]] === names[1] + ' · 정지', '정지된 기사: 이름 · 정지 — ' + JSON.stringify(X[ids[2]]));
ok(!(ids[0] in X) && r.drivers.some((d) => d.id === ids[0]), '목록에 있는 사람은 따로 보내지 않음(예전 그대로)');
// 화면: 칩 이름
const m = /const nm = \(id\) => \{ const d = r\.drivers\.find[^\n]*/.exec(A);
const nm = (rr) => new Function('r', (m ? m[0] : '') + '\n return nm;')(rr);
const f = nm({ drivers: [{ id: 'D1', name: '가', title: '운영자' }], exNames: { D2: '나 · 퇴사' } });
ok(f('D1') === '가 (운영자)' && f('D2') === '나 · 퇴사' && f('D9') === 'D9', '화면 칩: 목록 사람 「가 (운영자)」 · 퇴사자 「나 · 퇴사」 · 모르는 것은 그대로 — ' + [f('D1'), f('D2'), f('D9')].join(' / '));
ok(nm({ drivers: [] })('D2') === 'D2', '옛 서버 답(exNames 없음)에도 죽지 않음');
ok.end();
