// (S500) 로그인을 10번 틀려 15분 잠긴 기사: 비밀번호를 새로 정하면(본인 확인 뒤 재설정 · 사무실 임시 비밀번호 · 일괄) 잠김도 풀림 — 예전: 새 비밀번호로도 「15분간 잠겼습니다」 (대표 2026-12-03 「제안대로」)
//  사용: node sbtest/ts500.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const lockUp = (login) => { for (let i = 0; i < 11; i++) s.J("api_login('" + login + "', 'wrong-pass-1')"); return s.J("api_login('" + login + "', 'wrong-pass-1')"); };
const setPw = (id) => s.ev("(function () { var o = driverById_('" + id + "'); var f = passwordFields_('Start1234a'); f.pwMustChange = ''; writeFields_(SH.DRIVERS, o._row, f); forgetDriver_(o); return 1; })()");
['d1', 'd2', 'd3'].forEach(setPw);
const l1 = lockUp('d1x');
ok(l1.ok === false && /잠겼습니다/.test(l1.msg || ''), '1 10번 틀리면 잠김 (' + l1.msg + ')');
const t1 = s.J("adm_setTempPassword(" + T + ", 'd1', 'Temp1234a')");
const a1 = s.J("api_login('d1x', 'Temp1234a')");
ok(t1.ok === true && !/잠겼습니다/.test(a1.msg || '') && a1.ok !== false || (a1.code && !/잠겼습니다/.test(a1.msg || '')), '2 사무실이 임시 비밀번호를 정하면 바로 들어감 (' + JSON.stringify(a1).slice(0, 90) + ')');
const l2 = lockUp('d2x');
s.ev("cache_().put('rt:' + sha256b64_('reset-token-1'), 'd2', 600); 1");
const r2 = s.J("api_resetPassword('reset-token-1', 'Fresh1234a')"), a2 = s.J("api_login('d2x', 'Fresh1234a')");
ok(/잠겼습니다/.test(l2.msg || '') && r2.ok === true && !/잠겼습니다/.test(a2.msg || '') && a2.ok !== false, '3 본인 확인 뒤 새 비밀번호를 정하면 바로 들어감 (' + JSON.stringify(a2).slice(0, 90) + ')');
const l3 = lockUp('d3x');
const b3 = s.J("adm_setTempPasswordBulk(" + T + ", ['d3'], { mode: 'same', password: 'Bulk1234a' })"), a3 = s.J("api_login('d3x', 'Bulk1234a')");
ok(/잠겼습니다/.test(l3.msg || '') && b3.ok === true && !/잠겼습니다/.test(a3.msg || ''), '4 일괄 임시 비밀번호도 같음 (' + JSON.stringify(a3).slice(0, 90) + ')');
const l4 = lockUp('d1x');
ok(/잠겼습니다/.test(l4.msg || '') && /잠겼습니다/.test(s.J("api_login('d1x', 'Temp1234a')").msg || ''), '5 비밀번호를 새로 정하지 않으면 잠김은 그대로 (맞는 비밀번호로도 15분)');
ok.end();
