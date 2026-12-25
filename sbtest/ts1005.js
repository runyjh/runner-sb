// (S1005) 글쓴이가 지운 게시글을 사무실이 [다시 공개]하면 고친 적 없는 글에 「수정됨」이 붙던 것 (S989-71 의 남은 길)
//  사용: node sbtest/ts1005.js <runner-allinone 폴더>
const path = require('path');
const M = require('./_srvmini.js');
const SRCDIR = process.argv[2] || path.join(__dirname, '..', 'runyjh', 'runner-allinone');
const s = M.start(SRCDIR, '2026-12-01T17:00:00+09:00');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const call = (fn, ...a) => s.J(fn + '(' + a.map((x) => JSON.stringify(x)).join(',') + ')');
const T = JSON.stringify(s.tok);
const tk = {}; ['d1', 'd2', 'd3'].forEach((d) => { tk[d] = s.ev("createSession_('" + d + "', false).token"); });
const end = () => { console.log(fail ? 'FAILED ' + fail : 'OK ' + pass); process.exit(fail ? 1 : 0); };
const sv = call('api_bdSave', tk.d1, { cat: s.J('BD_CATS[0]'), title: '시험 글', body: '내용입니다' });
const id = sv.id || s.J("readAll_(SH.BPOST)[0].id");
const post = () => { const l = call('api_bdList', tk.d2, {}); return (l.posts || l.list || []).find((x) => x.id === id); };
ok(post() && !post().edited, '차림: 새 글은 수정됨 아님');
s.ev("(function(){ Date.__setClock(function () { return " + Date.parse('2026-12-01T17:05:00+09:00') + "; }); return 1; })()");
ok(call('api_bdDelete', tk.d1, id).ok && !post(), '글쓴이가 지움 → 목록에서 빠짐');
ok(s.J("readAll_(SH.BPOST)[0].status") === s.J('BD_ST.DEL'), '상태는 삭제');
call('adm_bdAction', s.tok, '글', id, 'show');
ok(post() && !post().edited, '사무실이 다시 공개 → 수정됨이 안 붙음');
// 글쓴이가 정말 고치면 수정됨
s.ev("(function(){ Date.__setClock(function () { return " + Date.parse('2026-12-01T17:10:00+09:00') + "; }); return 1; })()");
const e = call('api_bdSave', tk.d1, { id: id, cat: s.J('BD_CATS[0]'), title: '시험 글', body: '고친 내용입니다' });
ok(e.ok && post() && post().edited, '글쓴이가 고치면 수정됨: ' + JSON.stringify(e).slice(0, 80));
end();
