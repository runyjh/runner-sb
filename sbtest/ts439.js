// (S439) 통장 내역: 이미 저장한 기간의 파일을 다시 올리면, 전에 손으로 고른 통장 이름이 자동 추정 값(추정이 안 되면 빈칸)으로 바뀌어 저장됨
//  → 미리보기가 그 계좌의 저장된 줄에 적힌 통장 이름을 먼저 고른 채로 보여 줌 (지금 통장 목록에 있는 이름만)
//  사용: node sbtest/ts439.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const rows = [{ acct: '1002-123-456789', bank: '우리', date: '2026-11-10', time: '10:00:00', io: '출금', amt: 50000, bal: 100000, memo: '주유소' }, { acct: '1002-123-456789', bank: '우리', date: '2026-11-11', time: '11:00:00', io: '출금', amt: 30000, bal: 70000, memo: '식당' }, { acct: '3333-01-7777777', bank: '카카오', date: '2026-11-12', time: '09:00:00', io: '입금', amt: 1000, bal: 1000, memo: '이자' }];
const preview = () => s.J("adm_bankPreview(" + T + ", " + JSON.stringify({ rows: rows }) + ")");
const save = (list) => s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: list, bankName: '', opt: { learn: false } }) + ")");
const stored = () => s.J("stlReadMonth_('stl_bankrows', '2026-11').map(function (x) { return { acct4: x.acct4, bankName: x.bankName }; })");
let p = preview(); ok(p.ok && p.rows.length === 3 && p.banks.length >= 2, '미리보기 3줄 · 통장 목록 있음 — ' + (p.msg || ''));
const pick = p.banks[1].name;
ok(p.accts.every((a) => a.bankName === '') && p.rows.every((x) => x.bankName === ''), '처음에는 추정이 안 돼 통장 이름이 빈칸');
// 화면에서 첫 계좌만 통장을 손으로 고름 (화면이 하는 일 그대로: 그 계좌의 줄에 이름을 적음)
p.rows.forEach((x) => { if (x.acct4 === '6789') x.bankName = pick; });
let r = save(p.rows); ok(r.ok && r.saved === 3, '처음 저장 3줄 — ' + JSON.stringify(r));
ok(stored().filter((x) => x.acct4 === '6789').every((x) => x.bankName === pick), '저장된 줄에 고른 통장 이름');
// 같은 기간을 다시 올림
p = preview();
const a1 = p.accts.filter((a) => a.acct4 === '6789')[0], a2 = p.accts.filter((a) => a.acct4 !== '6789')[0];
ok(a1 && a1.bankName === pick, '다시 올린 미리보기: 전에 고른 통장이 골라진 채로 — ' + JSON.stringify(a1 && a1.bankName));
ok(p.rows.filter((x) => x.acct4 === '6789').every((x) => x.bankName === pick), '줄에도 같은 이름');
ok(a2 && a2.bankName === '' && p.rows.filter((x) => x.acct4 !== '6789').every((x) => x.bankName === ''), '안 골랐던 계좌는 그대로 빈칸');
ok(p.bankName === pick, '첫 계좌 이름(화면이 계좌 목록이 없을 때 쓰는 값)도 같음');
r = save(p.rows); ok(r.ok && r.replaced === 3, '다시 저장(3줄 바뀜)');
ok(stored().filter((x) => x.acct4 === '6789').every((x) => x.bankName === pick), '다시 올린 뒤에도 통장 이름이 남음 — ' + JSON.stringify(stored()));
// 통장 목록에서 없어진 이름은 고르지 않음 (화면 고르기에 없는 이름이 줄에만 남지 않게)
s.J("(function () { stlWriteAll_('stl_bank', stlRead_('stl_bank').filter(function (b) { return b.name !== " + JSON.stringify(pick) + "; })); return 1; })()");
p = preview(); ok(p.accts.filter((a) => a.acct4 === '6789')[0].bankName === '', '통장 목록에서 지운 이름은 안 고름');
ok.end();
