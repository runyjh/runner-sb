// (S1016) 계정 추가: 저장은 됐는데 답만 끊겨 같은 요청 번호(rid)로 다시 보내면 계정이 두 개 생기던 것 → 한 번만 (S989-44 와 같은 규칙)
//  사용: node sbtest/ts1016.js <runner-allinone 폴더>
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

const n = () => s.J("readAll_(SH.ACC).length");
const n0 = n();
const a1 = call('adm_accSave', s.tok, { rid: 'r1', service: '쿠팡 어드민', loginId: 'aa', password: 'pw1234' });
const a2 = call('adm_accSave', s.tok, { rid: 'r1', service: '쿠팡 어드민', loginId: 'aa', password: 'pw1234' });
ok(a1.ok && a2.ok && n() === n0 + 1, '1 같은 요청 번호로 다시 보내면 계정 1개: ' + (n() - n0));
ok(a2.account && a1.account && a2.account.id === a1.account.id, '2 다시 보낸 답은 처음 만든 계정');
const a3 = call('adm_accSave', s.tok, { rid: 'r2', service: '쿠팡 어드민', loginId: 'aa', password: 'pw1234' });
ok(a3.ok && a3.account.id !== a1.account.id && n() === n0 + 2, '3 새 번호(답을 받은 뒤 또 추가)는 새 계정');
const a4 = call('adm_accSave', s.tok, { service: '팀즈' }), a5 = call('adm_accSave', s.tok, { service: '팀즈' });
ok(a4.ok && a5.ok && a4.account.id !== a5.account.id, '4 번호 없이 보내면 예전대로 따로');
const e1 = call('adm_accSave', s.tok, { id: a1.account.id, rid: 'r1', service: '쿠팡 어드민2' });
ok(e1.ok && e1.account.service === '쿠팡 어드민2' && n() === n0 + 4, '5 고치기는 예전대로');
call('adm_accDelete', s.tok, a3.account.id);
const a6 = call('adm_accSave', s.tok, { rid: 'r2', service: '쿠팡 어드민' });
ok(a6.ok && a6.account.id !== a3.account.id, '6 지운 뒤 같은 번호는 새로 만듦');
const adm = src('Admin.html'), m = adm.match(/const RID = \{ fn: \{([^}]*)\}/);
ok(m && /adm_accSave: 1/.test(m[1]), '7 올인원 화면이 계정 추가에 요청 번호를 붙임');
end();
