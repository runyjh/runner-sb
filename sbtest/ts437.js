// (S437) 통장 내역 올리기 미리보기: 이미 분류를 확인해 저장한 줄(확인됨)을 다시 올리면 맨 위 「미분류 N」에 세어짐 → 「미분류」 고르기로 걸러 보면 0줄인데 숫자는 N
//  사용: node sbtest/ts437.js <runner-allinone 폴더>
const M = require('./_srvmini.js'), ok = M.report(), s = M.start(process.argv[2]);
const T = JSON.stringify(s.tok);
const rows = [{ acct: '1002-123-456789', bank: '우리', date: '2026-11-10', time: '10:00:00', io: '출금', amt: 50000, bal: 100000, memo: '주유소' }, { acct: '1002-123-456789', bank: '우리', date: '2026-11-11', time: '11:00:00', io: '출금', amt: 30000, bal: 70000, memo: '식당' }, { acct: '1002-123-456789', bank: '우리', date: '2026-11-12', time: '12:00:00', io: '출금', amt: 20000, bal: 50000, memo: '모르는곳' }];
const preview = () => s.J("adm_bankPreview(" + T + ", " + JSON.stringify({ rows: rows }) + ")");
let p = preview();
const n0 = p.rows.filter((x) => x.status === '미분류').length;
ok(p.cnt.none === n0 && p.cnt.auto + p.cnt.check + p.cnt.none === 3, '처음 올릴 때: 「미분류」 수 = 상태가 미분류인 줄 수 — ' + JSON.stringify(p.cnt));
p.rows[0].cat = '운영비'; p.rows[0].status = '확인됨'; p.rows[1].cat = '운영비'; p.rows[1].status = '확인됨'; /* (S507) 화면은 손으로 고른 줄을 「확인됨」으로 보냄 — 예전 시험은 「확인」으로 보내 실제 화면과 달랐음 */
let r = s.J("adm_bankSave(" + T + ", " + JSON.stringify({ rows: p.rows, bankName: '', opt: { learn: false } }) + ")"); ok(r.ok, '두 줄을 분류해 저장');
p = preview();
const st = p.rows.map((x) => x.status), none = st.filter((x) => x === '미분류').length;
ok(st.filter((x) => x === '확인됨').length === 2, '다시 올림: 저장한 두 줄은 확인됨 — ' + st.join(','));
ok(p.cnt.none === none, '맨 위 「미분류」 수가 화면의 「미분류」 고르기(상태 = 미분류)와 같음 — 수 ' + p.cnt.none + ' · 줄 ' + none);
ok(p.cnt.saved === 3 && p.cnt.total === 3, '이미 저장됨 3 · 전체 3 은 그대로');
const fs = require('fs'), path = require('path'), ad = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
ok(ad.indexOf("S.f === 'none' ? x.status === '미분류'") > 0, '화면의 「미분류」 고르기 기준이 그대로');
ok.end();
