// (S607) 기사스케줄 비고 칸: 저장된 글자가 보낸 글자와 다를 때(줄 순서 · 시각 모양 · 빈 줄 · 보기만인 메모) 화면이 보낸 글자를 그대로 들고 있어
//  같은 칸을 한 번 더 고치면 「다른 곳에서 먼저 바뀐 칸」으로 거절되고 방금 고친 글이 사라지던 것
//  → 서버가 저장된 뒤의 칸 글자(noteNow)를 돌려주고 화면이 그 글자로 맞춤
//  사용: node sbtest/ts607.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-07T10:00:00+09:00');
const T = JSON.stringify(s.tok), D = '2026-12-08';
const save = (row, date, value, old) => s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: row, date: date, value: value, old: old }]) + ')');
const cell = (row, date) => { const n = s.J('adm_schWeek(' + T + ", '2026-12-06').notes").filter((x) => x.id === row)[0] || {}; return (n.cells || {})[date] || ''; };
const nowOf = (r, row, date) => ((r.noteNow || []).filter((c) => c.row === row && c.date === date)[0] || {}).current;

// 1) 줄을 위에 끼워 넣음 → 새 메모는 뒤에 붙음 (만든 때 순서)
let r = save('NOTE1', D, '둘째', '');
ok(r.ok && r.saved === 1 && !(r.noteNow || []).length, '1 보낸 글자 그대로 저장되면 noteNow 는 비어 있음');
r = save('NOTE1', D, '첫째\n둘째', '둘째');
ok(r.ok && r.saved === 1 && nowOf(r, 'NOTE1', D) === '둘째\n첫째', '2 위에 끼워 넣은 줄: 저장된 뒤의 칸 글자를 돌려줌 (' + JSON.stringify(r.noteNow) + ')');
ok(cell('NOTE1', D) === '둘째\n첫째', '3 다시 받은 표의 칸과 같음');
// 2) 화면이 그 글자를 바탕으로 한 번 더 고침 → 거절되지 않음
r = save('NOTE1', D, '둘째\n첫째 고침', nowOf(r, 'NOTE1', D) || '첫째\n둘째');
ok(r.ok && r.saved === 1 && !r.conflicts.length, '4 이어서 고쳐도 「먼저 바뀐 칸」으로 거절되지 않음 (' + JSON.stringify(r.conflicts) + ')');
// 3) 시각을 적은 줄은 앞으로 · 9:30 → 09:30
const D2 = '2026-12-09';
r = save('NOTE1', D2, '가\n9:30 나', '');
ok(nowOf(r, 'NOTE1', D2) === '09:30 나\n가' && cell('NOTE1', D2) === '09:30 나\n가', '5 시각 줄: 저장된 글자(09:30 나 / 가)를 돌려줌');
// 4) 빈 줄은 메모가 안 됨
const D3 = '2026-12-10';
r = save('NOTE1', D3, '가\n\n나', '');
ok(nowOf(r, 'NOTE1', D3) === '가\n나', '6 빈 줄이 빠진 글자를 돌려줌');
// 5) 보기만인 메모(업무스케줄에서 분류 없이 쓴 것)를 지우려 해도 남음 → 남은 글자를 돌려줌
const D4 = '2026-12-11';
s.J('adm_memoSave(' + T + ", { date: '" + D4 + "', content: '업무스케줄에서 쓴 글' })");
r = save('NOTE1', D4, '', '업무스케줄에서 쓴 글');
ok((r.noteKept || []).length === 1 && nowOf(r, 'NOTE1', D4) === '업무스케줄에서 쓴 글', '7 보기만인 메모는 남고 그 글자를 돌려줌');

// 화면: 저장 답의 noteNow 를 바탕(sBase)과 칸에 넣음 · 그 사이 더 고친 칸은 고친 글을 지키고 바탕만 맞춤
const ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
const a = ad.indexOf('(r.noteNow || []).forEach(');
ok(a > 0, '8 화면이 noteNow 를 받음');
if (a > 0) {
  const line = ad.slice(a, ad.indexOf('\n', a));
  const run = (pend) => { const sBase = { 'NOTE1|d': '보낸 글' }, sPending = pend, SD = { cells: { NOTE1: { d: pend['NOTE1|d'] ? pend['NOTE1|d'].value : '보낸 글' } } }, sent = { 'NOTE1|d': '보낸 글' };
    new Function('r', 'sent', 'sBase', 'sPending', 'SD', line)({ noteNow: [{ row: 'NOTE1', date: 'd', current: '저장된 글' }, { row: 'NOTE2', date: 'd', current: '안 보낸 칸' }] }, sent, sBase, sPending, SD); return { sBase, SD }; };
  let o = run({});
  ok(o.sBase['NOTE1|d'] === '저장된 글' && o.SD.cells.NOTE1.d === '저장된 글' && !o.SD.cells.NOTE2, '9 바탕과 칸이 저장된 글자로 · 안 보낸 칸은 건드리지 않음');
  o = run({ 'NOTE1|d': { row: 'NOTE1', date: 'd', value: '그 사이 더 고친 글' } });
  ok(o.sBase['NOTE1|d'] === '저장된 글' && o.SD.cells.NOTE1.d === '그 사이 더 고친 글', '10 그 사이 더 고친 칸: 고친 글은 그대로 · 바탕만 맞춤');
}
ok.end();
