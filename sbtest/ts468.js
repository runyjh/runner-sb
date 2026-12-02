// (S468) 비밀번호를 바꾸면(찾기 · 사무실 임시 비밀번호) 그 전의 로그인은 끊겨야 하는데, 네 군데가 그 확인을 안 함
//  ① 로그인 옮기기 번호 만들기(api_handoffMake) — 끊겨야 할 옛 로그인으로 번호를 만들어 새 로그인(자동 로그인)을 받아 갈 수 있었음
//  ② 공지 사진 · 확인 기록(스케줄 변경 내용이 함께 옴) · 스케줄 변경 확인 · 허위 배송 확인 — 옛 로그인으로도 됨
//  → 다른 기사앱 함수(pmUser_ · api_checkSession · api_notices)와 같은 확인
//  사용: node sbtest/ts468.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const tk = JSON.stringify(s.J("createSession_('d1', false).token"));
// 바꾸기 전: 모두 됨
let r = s.J("api_handoffMake(" + tk + ")");
ok(r.ok === true && !!r.code, '바꾸기 전: 로그인 옮기기 번호가 만들어짐');
r = s.J("api_handoffUse(" + JSON.stringify(r.code) + ")");
ok(r.ok === true && !!r.token, '바꾸기 전: 그 번호로 새 로그인');
ok(s.J("api_seen(" + tk + ", []).ok") === true && s.J("api_seenAck(" + tk + ", []).ok") === true && s.J("api_fakeAck(" + tk + ", []).ok") === true, '바꾸기 전: 확인 기록 · 스케줄 변경 확인 · 허위 배송 확인');
// 30초 뒤 비밀번호가 바뀜 (본인 확인 뒤 재설정과 같은 저장)
s.ev("(function () { var o = driverById_('d1'); var f = passwordFields_('Newpass123'); f.pwChangedAt = msText_(Date.now() + 30000); writeByKey_(SH.DRIVERS, 'id', o.id, o._row, f); forgetDriver_(o); return 1; })()");
ok(s.J("api_checkSession(" + tk + ").code") === 'EXPIRED', '바꾼 뒤: 옛 로그인은 끊김(자동 로그인 확인)');
r = s.J("api_handoffMake(" + tk + ")");
ok(r.ok === false && r.code === 'EXPIRED', '바꾼 뒤: 옛 로그인으로 로그인 옮기기 번호를 못 만듦 — ' + JSON.stringify(r).slice(0, 80));
['api_seen(' + tk + ', [])', 'api_seenAck(' + tk + ', [])', 'api_fakeAck(' + tk + ', [])', "api_ntPhoto(" + tk + ", 'N1', 0)"].forEach((c) => {
  const x = s.J(c); ok(x.ok === false && x.code === 'EXPIRED', '바꾼 뒤: 옛 로그인은 끊김 — ' + c.split('(')[0]);
});
// 다른 기사 · 관리자는 그대로
const t2 = JSON.stringify(s.J("createSession_('d2', false).token"));
ok(s.J("api_handoffMake(" + t2 + ").ok") === true && s.J("api_seen(" + t2 + ", []).ok") === true, '다른 기사는 그대로');
ok(s.J("api_handoffMake(" + JSON.stringify(s.tok) + ").ok") === false, '관리자 로그인으로는 기사앱 옮기기 번호를 안 만듦');
ok.end();
