// (S989-16) 통장 PDF 글자 줄 읽기: 마이너스 잔액 · 내용 없는 줄이 말없이 빠지지 않음 · 못 읽은 줄은 알려 줌
//  쓰기: node sbtest/ts989-16.js [원본 폴더]
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone'), 'src/Admin.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const kind = cut('const KIND_RX =', '\n'), num = cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n');
const parse = new Function(kind + '\n' + num + '\n' + cut('function parseLines(lines) {', '/** 엑셀·CSV') + '\nreturn parseLines;')();
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const K = ['카카오뱅크 거래내역서', '거래일시 구분 거래금액 거래후잔액 거래내용', '계좌번호 3333-00-0000000'];
const k = parse(K.concat(['2026.12.01 10:00:00 입금 100,000 150,000 가나다 일반이체', '2026.12.02 11:00:00 출금 -200,000 -50,000 라마바 일반이체', '2026.12.03 12:00:00 입금 50,000 0', '조회기간 2026.12.01 ~ 2026.12.31'])).rows;
ok('#1 카카오: 세 줄 모두', k.length === 3, k);
ok('#2 마이너스 잔액', k[1] && k[1].amt === 200000 && k[1].bal === -50000 && k[1].io === '출금' && k[1].memo === '라마바', k[1]);
ok('#3 내용 없는 줄', k[2] && k[2].amt === 50000 && k[2].memo === '', k[2]);
const W = ['우리은행 거래실적증명서', '거래일시 구분 내용 지급금액 입금금액 잔액'];
const w = parse(W.concat(['2026.12.01 10:00:00 인터넷 가나다 1,000 0 5,000', '2026.12.02 10:00:00 인터넷 라마바 9,000 0 -4,000'])).rows;
ok('#4 우리: 마이너스 잔액', w.length === 2 && w[1].amt === 9000 && w[1].bal === -4000, w);
const p = parse(K.concat(['2026.12.01 10:00:00 입금 100,000 150,000 가나다 일반이체', '2026.12.02 11:00:00 취소 -200,000원 (잔액 50,000)', '2026.12.01 ~ 2026.12.31']));
ok('#5 못 읽은 줄은 알려 줌 (기간 줄은 아님)', p.rows.length === 1 && p.miss && p.miss.length === 1, p.miss);
// (S989-18)
const u = parse(W.concat(['2026-12-01 09:00:00 입금 123456 0 5,000 -2,000', '2026-12-02 09:00:00 인터넷 3,000 0 1,000', '2026-12-03 09:00:00 펌뱅킹 500 0 500'])).rows;
ok('#6 우리: 「입금 + 숫자 내용」을 카카오 모양으로 잘못 읽지 않음', u[0] && u[0].amt === 5000 && u[0].bal === -2000 && u[0].memo === '123456' && u[0].io === '입금', u[0]);
ok('#7 우리: 내용 없는 줄', u.length === 3 && u[1].amt === 3000 && u[1].io === '출금' && u[1].kind === '인터넷' && u[1].time === '09:00:00' && u[2].amt === 500, u);
const z = parse(K.concat(['2026.12.01 10:00:00 입금 100,000 150,000 가나다 일반이체', '2026.12.02 11:00:00 출금', '1,000 -500 라마바 일반이체', '2026.12.03 12:00:00 입금 700 200', '카카오뱅크']));
ok('#8 카카오: 두 줄로 갈라진 거래', z.rows.length === 3 && z.rows[1].amt === 1000 && z.rows[1].bal === -500 && z.rows[1].memo === '라마바' && !z.miss.length, z);
ok('#9 은행 이름 줄을 내용으로 쓰지 않음', z.rows[2] && z.rows[2].memo === '', z.rows[2]);
ok('#10 작은 금액 줄도 못 읽으면 알려 줌', parse(K.concat(['2026.12.01 10:00:00 입금 100,000 150,000 가나다', '2026.12.02 11:00:00 취소 -200 300'])).miss.length === 1);
const f = parse(['카카오뱅크 거래내역서 거래일시 구분 거래금액 거래후잔액 거래내용 2026.12.01 10:00:00 출금 -5,000 -2,000 가나다 2026.12.02 10:00:00 입금 9,000 7,000 라마바']);
ok('#11 한 줄로 붙은 글: 마이너스 잔액도', f.rows.length === 2 && f.rows[0].bal === -2000 && !f.miss.length, f);
console.log(bad ? '\n실패 ' + bad : '\n모두 통과'); process.exit(bad ? 1 : 0);
