// (S1018) 게시판 댓글: 저장은 됐는데 답만 끊겨 다시 보내면 댓글 · 알림이 두 번 → 같은 요청 번호면 한 번만 (글은 S989-44 로 이미 그렇게 됨)
//  사용: node sbtest/ts1018.js <runner-allinone 폴더>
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

const tk = {}; ["d1", "d2", "d3"].forEach((d) => { tk[d] = s.ev("createSession_(\x27" + d + "\x27, false).token"); });
const CAT = s.J('BD_CATS[0]');
const P = call('api_bdSave', tk.d1, { cat: CAT, title: '글 하나', body: '내용입니다' });
const nc = () => s.J("readAll_(SH.BCMT).filter(function (c) { return c.postId === '" + P.id + "'; }).length");
const na = () => s.J("readAll_(SH.PALERT).length");
const cm = () => s.J("readAll_(SH.BPOST).filter(function (p) { return p.id === '" + P.id + "'; })[0].cmts");
const al0 = na();
let r1 = call('api_bdComment', tk.d2, P.id, '좋은 글이네요', '', 'q1'), r2 = call('api_bdComment', tk.d2, P.id, '좋은 글이네요', '', 'q1');
ok(r1.ok && r2.ok && nc() === 1, '1 같은 요청 번호로 다시 보내면 댓글 1개: ' + nc());
ok(String(cm()) === '1', '2 댓글 수도 1: ' + cm());
ok(na() === al0 + 1, '3 글쓴이 알림도 한 번: ' + (na() - al0));
r1 = call('api_bdComment', tk.d2, P.id, '좋은 글이네요', '', 'q2');
ok(r1.ok && nc() === 2, '4 새 번호(일부러 같은 댓글을 또)는 새 댓글');
r1 = call('api_bdComment', tk.d3, P.id, '좋은 글이네요', '', 'q1');
ok(r1.ok && nc() === 3, '5 다른 기사가 같은 번호여도 따로');
r1 = call('api_bdComment', tk.d2, P.id, '번호 없는 댓글', ''); r2 = call('api_bdComment', tk.d2, P.id, '번호 없는 댓글', '');
ok(r1.ok && r2.ok && nc() === 5, '6 번호 없이 보내면 예전대로 따로');
const idx = src('Index.html');
const line = idx.split('\n').filter((l) => l.indexOf("bdRun('api_bdComment'") >= 0)[0] || '';
ok(/bdCmtRid/.test(line) && /\[bdCurId, v, bdReply \? bdReply\.id : '', /.test(line), '7 기사앱이 댓글에 요청 번호를 붙여 보냄');
/* 화면: 답을 못 받으면 같은 번호 · 답을 받으면 새 번호 */
const fn = (idx.match(/function bdCmtRid\([^]*?\n  \}/) || [''])[0];
let R = null;
try { R = new Function(fn + '; return bdCmtRid;')(); } catch (e) { R = null; }
ok(!!R, '8 번호 만드는 함수가 있음');
if (R) {
  const x = R('p1', '', '안녕'), y = R('p1', '', '안녕');
  ok(x && x === y, '9 답을 못 받은 채 같은 댓글을 다시 보내면 같은 번호');
  ok(R('p1', '', '다른 말') !== x && R('p2', '', '안녕') !== x && R('p1', 'c9', '안녕') !== x, '10 글 · 답글 대상 · 내용이 다르면 새 번호');
  const z = R('p1', '', '안녕'); R.done(z);
  ok(R('p1', '', '안녕') !== z, '11 답을 받은 뒤 같은 댓글은 새 번호');
}
end();
