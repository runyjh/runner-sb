// S549: 올인원 업무스케줄 — 첨부가 달린 댓글을 지우면 서버는 그 첨부도 함께 지우는데(S545), 화면의 메모에는 남아
//   달력 칸의 📎 수가 새로 읽을 때까지 틀리게 보이던 것 → 댓글과 함께 화면에서도 뺌
const fs = require('fs'), path = require('path');
const root = process.argv[2] || 'runyjh/runner-allinone';
const ad = fs.readFileSync(path.join(root, 'src', 'Admin.html'), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
const a = ad.indexOf("api('adm_memoCmtDel', cid).then("), b = ad.indexOf('\n', a);
ok(a > 0, '댓글 지우기 줄을 찾음');
const line = ad.slice(a, b).replace(/\s*return;\s*$/, '');
(async () => {
  const m = { id: 'M1', cmts: [{ id: 'C1' }, { id: 'C2' }], files: [{ id: 'F0', cmtId: '' }, { id: 'F1', cmtId: 'C1' }, { id: 'F2', cmtId: 'C1' }, { id: 'F3', cmtId: 'C2' }, { id: 'F4' }] };
  const log = [];
  const go = (res, mm) => new Function('api', 'm', 'cid', 'e', 'toast', 'DSB', 'renderCal', 'renderDay', 'mfCur', line)(() => Promise.resolve(res), mm, 'C1', { target: {} }, (t) => log.push('toast ' + t), {}, () => log.push('cal ' + (mm.files || []).length), () => log.push('day'), (x) => x); /* (S605) 그 줄이 지금 목록의 메모(mfCur)를 고침 */
  go({ ok: true }, m); await new Promise((r) => setTimeout(r, 20));
  ok(m.cmts.map((c) => c.id).join() === 'C2', '댓글은 화면에서 빠짐');
  ok(m.files.map((f) => f.id).join() === 'F0,F3,F4', '그 댓글의 첨부만 화면에서 빠짐 (메모 첨부 · 다른 댓글 첨부는 그대로) — ' + m.files.map((f) => f.id).join());
  ok(log.indexOf('cal 3') >= 0 && log.indexOf('day') >= 0, '달력(📎 수) · 그날 목록을 뺀 뒤에 다시 그림 ' + log.join(' / '));
  const m2 = { id: 'M2', cmts: [{ id: 'C1' }], files: [{ id: 'F1', cmtId: 'C1' }] }; log.length = 0;
  go({ ok: false, msg: '거절' }, m2); await new Promise((r) => setTimeout(r, 20));
  ok(m2.cmts.length === 1 && m2.files.length === 1 && log[0] === 'toast 거절', '서버가 거절하면 아무것도 안 뺌');
  const m3 = { id: 'M3', cmts: [{ id: 'C1' }] }; go({ ok: true }, m3); await new Promise((r) => setTimeout(r, 20));
  ok(Array.isArray(m3.files) && m3.files.length === 0 && m3.cmts.length === 0, '첨부 칸이 없던 메모도 오류 없이');
  console.log(fails ? 'FAILED ' + fails : 'ts549 ok'); process.exit(fails ? 1 : 0);
})();
