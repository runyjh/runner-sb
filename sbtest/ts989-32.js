// (S989-32) 6차 검토에서 나온 은행 엑셀 · 통장 PDF · 비고 줄 · 아이디 빈 줄 · 날짜
//  사용: node sbtest/ts989-32.js [원본 폴더]
const fs = require('fs'), path = require('path'), SRC = process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone');
const h = fs.readFileSync(path.join(SRC, 'src/Admin.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const xl = cut('const xlDate =', '\n  };') + '\n  };';
const BK = new Function(xl + '\n' + cut('const KIND_RX =', '\n') + '\n' + cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n') + '\n' + cut('function parseLines(lines) {', 'async function onFile') + '\nreturn { parseLines, parseSheets };')();
const tiN = new Function(cut('const tiN = (v) =>', '\n') + '\nreturn tiN;')();
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const sh = (...S) => { const p = BK.parseSheets(S.map((t, i) => ({ name: '시트' + (i + 1), rows: t.trim().split('\n').map((l) => l.trim().split('|').map((x) => x.trim())) }))); return p.rows.map((x) => [x.bank, x.acct, x.io, x.amt, x.bal, x.memo].join('|')); };
const eq = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), a);
eq('안내 줄에 「거래일자」가 먼저 있어도 계좌를 읽음', sh(`카카오뱅크 거래내역
  계좌번호|3333-01-1111111
  거래일시|입금액|출금액|잔액|내용
  2026-12-01 09:00:00|50000||150000|가`, `조회기준|거래일자순
  우리은행 계좌거래내역 조회
  계좌번호|1002-123-456789
  거래일시|입금액|출금액|잔액|내용
  2026-12-01 09:00:00||50000|100000|나`), ['카카오뱅크|3333-01-1111111|입금|50000|150000|가', '우리은행|1002-123-456789|출금|50000|100000|나']);
eq('「거래금액」과 「출금(원)」이 함께', sh(`거래일시|거래금액|출금(원)|잔액
  2026-12-01 09:00:00|50000||150000
  2026-12-01 10:00:00|-10000|10000|140000`).map((x) => x.split('|').slice(2, 5).join('|')), ['입금|50000|150000', '출금|10000|140000']);
eq('빈 「기재내용」 = 「보낸분」 이름', sh(`계좌번호|1002-123-456789
  거래일시|입금액|잔액|기재내용|보낸분
  2026-12-01 09:00:00|50000|0||김민수`, `계좌번호|1002-123-456789
  거래일시|입금액|잔액|기재내용|보낸분
  2026-12-01 09:00:00|50000|0||이영희`).map((x) => x.split('|')[5]), ['김민수', '이영희']);
eq('「적요」와 「기재내용」이 따로면 이름은 기재내용', sh(`거래일시|적요|기재내용|찾으신금액|맡기신금액|거래후잔액
  2026-12-01 09:00:00|인터넷|홍길동||50000|150000`).map((x) => x.split('|')[5]), ['홍길동']);
const P = (t) => { const p = BK.parseLines(t.trim().split('\n').map((x) => x.trim())); return { r: p.rows.map((x) => [x.io, x.amt, x.bal, x.bank].join('|')).join(' / '), miss: p.miss.length, acct: p.rows.map((x) => x.acct) }; };
let p = P(`카카오뱅크 거래내역
  2026-12-01 09:00:00 입금 100000 300000 예약 2026-12-02 10:00:00 출금
  50000 270000`); ok('내용 속 날짜일 수도 있으면 알려 줌', p.miss === 1, p);
p = P(`카카오뱅크 거래내역서
  계좌번호 3333-00-123456
  거래일시 구분 거래금액 거래후잔액 거래내용
  우리은행
  2026.12.01 09:00:00 입금 10,000 50,000 홍길동
  2026.12.02 09:00:00 입금 10,000 60,000 김철수`); ok('쪽 머리글 아래 떨어진 내용 「우리은행」', p.r === '입금|10000|50000|카카오뱅크 / 입금|10000|60000|카카오뱅크' && !p.miss, p);
p = P(`2026.12.01 09:00:00 출금 50,000 0 1,000,000
  2026.12.02 09:00:00 타행이체 홍길동 0 100,000 1,100,000`); ok('머리글 없는 우리은행 줄: 다음 거래로 은행을 앎', p.r === '출금|50000|1000000|우리은행 / 입금|100000|1100000|우리은행', p);
p = P(`카카오뱅크 거래내역서
  계좌번호 3333-00-123456
  2026.12.01 09:00:00 출금 10,000 50,000 계좌번호 222-222222
  2026.12.02 09:00:00 입금 10,000 60,000 김철수`); ok('내용에 적힌 계좌번호는 통장번호가 아님', p.acct.join() === '3333-00-123456,3333-00-123456', p);
eq('계산서 금액 칸 부호', ['+-50000', '+50000', '-50000', '+₩1,000'].map((x) => String(tiN(x))), ['NaN', '50000', '-50000', '1000']);
// 서버: 비고 줄 · 아이디 빈 줄 · 날짜
const s = require('./_srvmini.js').start(SRC), T = JSON.stringify(s.tok);
eq('저녁 시각이 붙은 엑셀 날짜', [s.ev("stlYmd_('45316.75')"), s.ev("stlYmd_('45316')"), s.ev("fcParse_([{ rows: [['workdate', 'camp', 'route', 'Delivery image'], ['45316.75', '안양1', '101A', '']] }], null)[0].date")], ['2024-01-25', '2024-01-25', '2024-01-25']);
const week = (d) => ((s.J('adm_schWeek(' + T + ", '" + d + "').notes").filter((x) => x.id === 'NOTE1')[0] || {}).cells || {})[d] || '';
const memo = (o) => s.J('adm_memoSave(' + T + ', ' + JSON.stringify(o) + ')');
[['2027-03-03', '고친 메모가 반복 메모와 글이 같아도 안 사라짐', '15:00 점검\n16:00 인수인계', '15:00 점검'], ['2027-04-07', '두 줄 다 고침', '09:00 전체 점검\n15:00 점검', '09:00 전체 점검']].forEach(([D, n, v, must]) => {
  memo({ date: D, time: '09:00', content: '점검', rep: 'W3', until: D }); if (D < '2027-04') s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: 'NOTE1', date: D, value: '09:00 점검\n15:00 고객 전화', old: '09:00 점검' }]) + ')'); else memo({ date: D, time: '15:00', content: '고객 전화' }); // 고칠 수 있는 메모 · 보기만인 메모
  const old = week(D); s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: 'NOTE1', date: D, value: v, old }]) + ')'); const L = week(D).split('\n');
  ok(n, old === '09:00 점검\n15:00 고객 전화' && L.includes(must) && L.includes('09:00 점검') && L.length === (D < '2027-04' ? 3 : 4) && v.split('\n').every((x) => L.includes(x)), [old, L]); });
// 아이디 빈 줄
const H = ['구분', 'ID', '라우트', '배송일자', '캠프명', '배송건수', '총금액', '프레시백 회수 인센티브'], R = (id, amt, d, f) => ['', id, '101A', d === undefined ? '2026-12-01' : d, '안양1', 10, amt, f || 0];
const MP = new Function('rpWkBack', 'pkFillCamp', fs.readFileSync(path.join(SRC, 'src/MailParse.gs'), 'utf8') + '\nreturn MailParse_;')();
const cp = (...rows) => { const P = MP.coupang([{ name: '정산원천데이터', rows: [H, ...rows] }, { name: '분실및파손', rows: [['일자', '캠프', 'ID', '유형', '내용', '건수', '금액'], ['2026-12-01', '안양1', '', '분실', '', 1, 7000], ['2026-12-01', '안양1', 'aa', '분실', '', 1, 3000]] }]); return [P.noId, P.noLoss]; };
let q; try { q = cp(R('aa', 50000), R('', 50000)); } catch (e) { q = String(e); }
eq('아이디 빈 줄 금액이 합계와 같아도 · 분실파손 아이디 빈 줄도', q, [[50000], [7000]]);
try { q = cp(R('aa', 50000), R('', 0, undefined, 900), R('', 50000, '')); } catch (e) { q = String(e); }
eq('인센티브만 있는 줄 · 이름표 없는 합계 줄은 빼고', q, [[900], [7000]]);
console.log(bad ? 'FAIL ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
