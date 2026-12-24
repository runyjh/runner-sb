// (S989-17) 업무달력 반복 메모(🔁 매월 · 매주)가 기사스케줄 비고 줄에는 시작한 날 하루에만 보이던 것 → 걸리는 날짜마다 보임 · 완료는 그 날짜만 · 비고 칸에서 지워도 남음
//  사용: node sbtest/ts989-17.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2], '2026-12-07T10:00:00+09:00');
const T = JSON.stringify(s.tok);
const week = (d) => { const n = s.J('adm_schWeek(' + T + ", '" + d + "').notes").filter((x) => x.id === 'NOTE1')[0] || {}; return n.cells || {}; };
const memo = (o) => s.J('adm_memoSave(' + T + ', ' + JSON.stringify(o) + ')');
const save = (date, value, old) => s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: 'NOTE1', date, value, old }]) + ')');
const m = memo({ date: '2026-11-03', content: '급여이체일', rep: 'M20' }).memo, w = memo({ date: '2026-12-01', content: '주간회의', rep: 'W3', until: '2026-12-23' }).memo;
const id = String(m.id).split('@')[0], wid = String(w.id).split('@')[0];
ok(week('2026-11-01')['2026-11-03'] === undefined && week('2026-12-20')['2026-12-20'] === '급여이체일', '1 매월 20일: 12-20 에 보이고, 시작한 날(11-03)에는 안 보임 (업무달력과 같음)');
ok(week('2026-12-06')['2026-12-09'] === '주간회의' && week('2026-12-20')['2026-12-23'] === '주간회의' && !week('2026-12-27')['2026-12-30'], '2 매주 수요일: 끝나는 날까지만');
memo({ id: id + '@2026-12-20', done: true });
ok(week('2026-12-20')['2026-12-20'] === '급여이체일 ✓' && week('2027-01-17')['2027-01-20'] === '급여이체일', '3 완료는 그 날짜만');
let r = save('2026-12-09', '', '주간회의');
ok((r.noteKept || []).length === 1 && week('2026-12-06')['2026-12-09'] === '주간회의' && week('2026-12-13')['2026-12-16'] === '주간회의', '4 비고 칸에서 지워도 반복 메모는 남음');
r = save('2026-12-16', '주간회의\n새 글', '주간회의');
ok(r.ok && !r.conflicts.length && week('2026-12-13')['2026-12-16'] === '주간회의\n새 글', '5 반복 메모가 있는 칸에 새 글을 덧붙임');
r = save('2026-12-16', '주간회의', '주간회의\n새 글');
ok(week('2026-12-13')['2026-12-16'] === '주간회의' && week('2026-12-20')['2026-12-23'] === '주간회의', '6 덧붙인 글만 지워짐');
memo({ id: wid + '@2026-12-16', rep: '' });
ok(week('2026-12-06')['2026-12-09'] === undefined && week('2026-11-29')['2026-12-01'] === '주간회의', '7 반복을 끄면 원래 날짜 하루만');
ok.end ? ok.end() : 0;
