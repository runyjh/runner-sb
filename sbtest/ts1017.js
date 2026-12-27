// (S1017) 기사 등록: 저장은 됐는데 답만 끊겨 같은 요청 번호(rid)로 다시 보내면 기사가 두 명 생기던 것(아이디가 있으면 「이미 다른 기사가 쓰는 아이디」로 실패처럼 보임) → 한 번만
//  사용: node sbtest/ts1017.js <runner-allinone 폴더>
const path = require("path");
const M = require("./_srvmini.js");
const fs = require("fs");
const SRCDIR = process.argv[2] || path.join(__dirname, "..", "runyjh", "runner-allinone");
const s = M.start(SRCDIR, "2026-12-01T17:00:00+09:00");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const call = (fn, ...a) => s.J(fn + "(" + a.map((x) => JSON.stringify(x)).join(",") + ")");
const end = () => { console.log(fail ? "FAILED " + fail : "OK " + pass); process.exit(fail ? 1 : 0); };
const src = (f) => fs.readFileSync(path.join(SRCDIR, "src", f), "utf8");

const n = () => s.J("readAll_(SH.DRIVERS).length");
const n0 = n();
const f = { rid: 'k1', name: '시험기사', driverType: '고정' };
const a1 = call('adm_createDriver', s.tok, f, ''), a2 = call('adm_createDriver', s.tok, f, '');
ok(a1.ok && a2.ok && n() === n0 + 1, '1 같은 요청 번호로 다시 보내면 기사 1명: ' + (n() - n0) + ' ' + JSON.stringify(a2).slice(0, 80));
ok(a1.driver && a2.driver && a1.driver.id === a2.driver.id, '2 다시 보낸 답은 처음 등록한 기사');
const g = { rid: 'k2', name: '시험기사둘', driverType: '고정', loginId: 'newone@df' };
const b1 = call('adm_createDriver', s.tok, g, 'Test1234a'), b2 = call('adm_createDriver', s.tok, g, 'Test1234a');
ok(b1.ok && b2.ok && b2.driver.id === b1.driver.id && n() === n0 + 2, '3 아이디가 있는 등록도 다시 보내면 성공 답 · 1명: ' + JSON.stringify(b2).slice(0, 100));
const c1 = call('adm_createDriver', s.tok, { rid: 'k3', name: '시험기사', driverType: '고정' }, '');
ok(c1.ok && c1.driver.id !== a1.driver.id && n() === n0 + 3, '4 새 번호는 새 기사(이름이 같아도)');
const d1 = call('adm_createDriver', s.tok, { name: '번호없음', driverType: '고정' }, ''), d2 = call('adm_createDriver', s.tok, { name: '번호없음', driverType: '고정' }, '');
ok(d1.ok && d2.ok && d1.driver.id !== d2.driver.id, '5 번호 없이 보내면 예전대로 따로');
const e1 = call('adm_createDriver', s.tok, { rid: 'k9', name: '아이디겹침', driverType: '고정', loginId: 'newone@df' }, '');
ok(!e1.ok, '6 다른 요청이 같은 아이디면 예전대로 막음');
ok(s.J("readAll_(SH.DRIVERS).filter(function (o) { return o.rid !== undefined; }).length") === 0, '7 요청 번호가 기사 줄에 들어가지 않음');
const adm = src('Admin.html'), m = adm.match(/const RID = \{ fn: \{([^}]*)\}/);
ok(m && /adm_createDriver: 1/.test(m[1]), '8 올인원 화면이 기사 등록에 요청 번호를 붙임');
end();
