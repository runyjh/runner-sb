// (S440) 통장 내역 탭: 분류가 「미분류」인 줄에 메모만 적거나, 분류를 「미분류」로 되돌려 저장하면 상태가 「확인됨」이 됨
//  → 빨간 「미분류」 표시가 사라지고, 같은 기간을 다시 올려도 자동 분류를 다시 안 함 (올리는 창 · 저장은 미분류 줄의 상태를 「미분류」로 둠)
//  사용: node sbtest/ts440.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const rows = [{ acct: '1002-123-456789', bank: '우리', date: '2026-11-10', time: '10:00:00', io: '출금', amt: 50000, bal: 100000, memo: '알수없는가게' }, { acct: '1002-123-456789', bank: '우리', date: '2026-11-11', time: '11:00:00', io: '출금', amt: 30000, bal: 70000, memo: '또다른가게' }];
const preview = () => s.J("adm_bankPreview(" + T + ", " + JSON.stringify({ rows: rows }) + ")");
const save = (list) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: list, bankName: '', opt: { learn: true } }) + ")");
const setCat = (list) => s.J("adm_bankSetCat(" + T + ", '2026-11', " + JSON.stringify(list) + ")");
const stored = (k) => s.J("stlReadMonth_('stl_bankrows', '2026-11').map(function (x) { return { key: x.key, cat: x.cat, note: x.note, status: x.status }; })").filter((x) => x.key === k)[0];
let p = preview(); ok(p.ok && p.rows.every((x) => x.cat === '미분류' && x.status === '미분류'), '처음: 두 줄 모두 미분류 — ' + (p.msg || ''));
ok(save(p.rows).ok, '저장');
const k0 = p.rows[0].key, k1 = p.rows[1].key;
// 1) 미분류 줄에 메모만 적음 (화면은 분류도 함께 보냄)
ok(setCat([{ key: k0, cat: '미분류', refName: '', note: '뭔지 확인 중' }]).ok, '미분류 줄에 메모 저장');
let x = stored(k0); ok(x.cat === '미분류' && x.status === '미분류' && x.note === '뭔지 확인 중', '메모만 적은 미분류 줄은 상태도 미분류 — ' + JSON.stringify(x));
// 2) 분류를 골랐다가 미분류로 되돌림
setCat([{ key: k1, cat: '운영비', refName: '', note: '' }]); x = stored(k1); ok(x.cat === '운영비' && x.status === '확인됨', '분류를 고르면 확인됨');
setCat([{ key: k1, cat: '미분류', refName: '', note: '' }]); x = stored(k1); ok(x.cat === '미분류' && x.status === '미분류', '미분류로 되돌리면 상태도 미분류 — ' + JSON.stringify(x));
// 3) 다시 올린 미리보기: 미분류 줄은 「미분류」로 세고 다시 자동 분류를 해 봄 (규칙을 새로 배웠으면 그 분류로)
s.J("(function () { stlWriteAll_('stl_bankrules', [{ pattern: bkNorm_('알수없는가게'), cat: '소모품', refName: '', at: nowText_() }]); return 1; })()");
p = preview(); ok(p.cnt.none === 1, '다시 올린 미리보기 맨 위 「미분류」 = 1 (남은 한 줄) — ' + JSON.stringify(p.cnt));
const r0 = p.rows.filter((z) => z.key === k0)[0]; ok(r0.cat !== '미분류' && r0.status === '자동', '메모만 적어 둔 미분류 줄은 새로 배운 규칙으로 자동 분류됨 — ' + JSON.stringify({ cat: r0.cat, status: r0.status }));
ok.end();
