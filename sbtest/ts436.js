// (S436) 통장 내역: 이미 저장한 기간의 파일을 다시 올리면 줄에 적어 둔 메모가 지워짐 (올리는 창의 줄에는 메모 칸이 없어 빈 값으로 덮어씀)
//  사용: node sbtest/ts436.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const rows = [{ acct: '1002-123-456789', bank: '우리', date: '2026-11-10', time: '10:00:00', io: '출금', amt: 50000, bal: 100000, memo: '주유소' }, { acct: '1002-123-456789', bank: '우리', date: '2026-11-11', time: '11:00:00', io: '출금', amt: 30000, bal: 70000, memo: '식당' }];
const preview = () => s.J("adm_bankPreview(" + T + ", " + JSON.stringify({ rows: rows }) + ")");
const save = (list) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: list, bankName: '', opt: { learn: false } }) + ")");
const stored = () => s.J("stlReadMonth_('stl_bankrows', '2026-11').map(function (x) { return { key: x.key, cat: x.cat, note: x.note, status: x.status }; })");
let p = preview(); ok(p.ok && p.rows.length === 2, '미리보기 2줄 — ' + (p.msg || ''));
p.rows[0].cat = '운영비'; p.rows[0].status = '확인';
let r = save(p.rows); ok(r.ok && r.saved === 2, '처음 저장 2줄 — ' + JSON.stringify(r));
const k0 = p.rows[0].key;
r = s.J("adm_bankSetCat(" + T + ", '2026-11', " + JSON.stringify([{ key: k0, note: '11월 법인 차량 주유' }]) + ")");
ok(r.ok && stored().filter((x) => x.key === k0)[0].note === '11월 법인 차량 주유', '줄에 메모를 적음');
// 같은 기간을 다시 올림
p = preview(); ok(p.rows.every((x) => x.saved) && p.rows[0].note === undefined, '다시 올린 미리보기: 이미 저장된 줄 · 메모 칸은 없음');
r = save(p.rows); ok(r.ok && r.replaced === 2, '다시 저장(2줄 바뀜)');
ok(stored().filter((x) => x.key === k0)[0].note === '11월 법인 차량 주유', '다시 올린 뒤에도 메모가 남음 — ' + JSON.stringify(stored().filter((x) => x.key === k0)[0].note));
// 메모를 일부러 보낸 경우(빈 글 포함)는 보낸 대로
p.rows[0].note = ''; r = save(p.rows);
ok(stored().filter((x) => x.key === k0)[0].note === '', '메모를 빈 글로 보내면 지워짐(보낸 대로)');
ok.end();
