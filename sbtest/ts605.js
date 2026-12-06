// S605: 올인원 업무스케줄 — 댓글 · 첨부 지우기 답이 왔을 때 「누를 때 잡아 둔 메모」를 고치던 것
//   → 그 사이 달을 새로 받아 메모 목록이 새 것으로 바뀌었으면 지운 댓글 · 첨부가 화면에 그대로 남음(새로고침해야 맞음)
//   → 지금 목록의 그 메모(mfCur)를 고침 (S553 · S554 와 같은 방식)
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const cut = (head) => { const a = ad.indexOf(head), b = ad.indexOf('\n', a); ok(a > 0, '줄을 찾음 ' + head); return ad.slice(a, b).replace(/\s*return;\s*$/, ''); };
const cLine = cut("api('adm_memoCmtDel', cid).then("), fLine = cut("api('adm_memoFileDel', fid).then(");
ok(/const mfCur = \(m\) => memos\.find\(\(x\) => x\.id === m\.id\) \|\| m;/.test(ad), '1 지금 목록의 메모를 찾는 도우미가 그대로 있음');
const wait = () => new Promise((r) => setTimeout(r, 20));
const run = (line, res, old, cur, id) => { const log = []; new Function('api', 'm', 'cid', 'fid', 'e', 'toast', 'DSB', 'renderCal', 'renderDay', 'mfCur', line)(() => Promise.resolve(res), old, id, id, { target: {} }, (t) => log.push('toast ' + t), {}, () => log.push('cal'), () => log.push('day'), (x) => cur || x); return log; };
(async () => {
  const mk = () => ({ id: 'M1', cmts: [{ id: 'C1' }, { id: 'C2' }], files: [{ id: 'F0', cmtId: '' }, { id: 'F1', cmtId: 'C1' }, { id: 'F3', cmtId: 'C2' }] });
  // 댓글 지우기 — 답을 기다리는 사이 달을 새로 받아 목록의 메모가 새 것으로 바뀜
  let old = mk(), cur = mk(), log = run(cLine, { ok: true }, old, cur, 'C1'); await wait();
  ok(cur.cmts.map((c) => c.id).join() === 'C2', '2 지금 목록의 메모에서 댓글이 빠짐 — ' + cur.cmts.map((c) => c.id).join());
  ok(cur.files.map((f) => f.id).join() === 'F0,F3', '3 지금 목록의 메모에서 그 댓글의 첨부도 빠짐 — ' + cur.files.map((f) => f.id).join());
  ok(log.indexOf('cal') >= 0 && log.indexOf('day') >= 0, '4 뺀 뒤 다시 그림');
  // 목록이 그대로일 때(대부분)는 예전과 같음
  old = mk(); run(cLine, { ok: true }, old, null, 'C1'); await wait();
  ok(old.cmts.length === 1 && old.files.map((f) => f.id).join() === 'F0,F3', '5 목록이 그대로면 그 메모에서 빠짐');
  // 거절이면 아무것도 안 뺌
  old = mk(); cur = mk(); log = run(cLine, { ok: false, msg: '거절' }, old, cur, 'C1'); await wait();
  ok(cur.cmts.length === 2 && cur.files.length === 3 && log[0] === 'toast 거절', '6 거절이면 그대로');
  // 첨부 지우기
  old = mk(); cur = mk(); log = run(fLine, { ok: true }, old, cur, 'F0'); await wait();
  ok(cur.files.map((f) => f.id).join() === 'F1,F3', '7 지금 목록의 메모에서 첨부가 빠짐 — ' + cur.files.map((f) => f.id).join());
  ok(log.indexOf('cal') >= 0 && log.indexOf('day') >= 0, '8 뺀 뒤 다시 그림');
  old = mk(); run(fLine, { ok: true }, old, null, 'F0'); await wait();
  ok(old.files.map((f) => f.id).join() === 'F1,F3', '9 목록이 그대로면 그 메모에서 빠짐');
  cur = { id: 'M1' }; run(fLine, { ok: true }, mk(), cur, 'F0'); await wait();
  ok(Array.isArray(cur.files) && cur.files.length === 0, '10 새로 받은 메모에 첨부 칸이 없어도 오류 없이');
  console.log(fails ? 'FAILED ' + fails : 'ts605 ok'); process.exit(fails ? 1 : 0);
})();
