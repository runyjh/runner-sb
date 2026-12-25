// (S989-35) 7차 검토: 은행 엑셀 「구분」 방향 · 두 시트 겹침 · 안내 줄 · 통장 PDF 마지막 거래 · 분실파손 빈 줄 · 비고 줄에 새로 적은 글
//  사용: node sbtest/ts989-35.js [원본 폴더]
const fs = require('fs'), path = require('path'), SRC = process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone');
const h = fs.readFileSync(path.join(SRC, 'src/Admin.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const BK = new Function(cut('const xlDate =', '\n  };') + '\n  };\n' + cut('const KIND_RX =', '\n') + '\n' + cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n') + '\n' + cut('function parseLines(lines) {', 'async function onFile') + '\nreturn { parseLines, parseSheets };')();
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; }, eq = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), a);
const sh = (...S) => BK.parseSheets(S.map((t, i) => ({ name: '시트' + (i + 1), rows: t.trim().split('\n').map((l) => l.trim().split('|').map((x) => x.trim())) }))).rows.map((x) => [x.acct, x.io, x.amt, x.memo].join('|'));
eq('「구분」의 출금을 따름 (「지급금액」 칸이 빈 줄)', sh(`계좌번호|3333-01
  거래일시|구분|거래금액|거래 후 잔액|거래내용|지급금액
  2026-12-01 09:00:00|출금|50,000|950,000|홍길동|
  2026-12-01 10:00:00|입금|30,000|980,000|김민수|`).map((x) => x.split('|').slice(1).join('|')), ['출금|50000|홍길동', '입금|30000|김민수']);
eq('음수 「거래금액」 = 출금', sh(`거래일시|거래금액|출금(원)|잔액|내용
  2026-12-01 09:00:00|-50000||150000|가`).map((x) => x.split('|')[1]), ['출금']);
const A = (nm) => `계좌번호|1002-123-456789
  거래일시|입금액|잔액|기재내용|보낸분
  2026-12-01 09:00:00|100000|300000||` + nm;
eq('한 시트에만 「보낸분」이 있어도 한 번만', sh(A(''), A('김민수')).map((x) => x.split('|')[3]), ['김민수']);
eq('이름이 다르면 둘 다', sh(A('이영희'), A('김민수')).length, 2);
eq('안내 줄에 「조회일자 · 지급액」', sh(`계좌번호|1002-111-111111
  거래일시|입금액|잔액|기재내용
  2026-12-01 09:00:00|1000|1000|가`, `조회일자|2026-12-01|지급액|0
  계좌번호|1002-222-222222
  거래일시|입금액|잔액|기재내용
  2026-12-01 09:00:00|2000|2000|나`).map((x) => x.split('|')[0]), ['1002-111-111111', '1002-222-222222']);
const P = (t) => { const p = BK.parseLines(t.trim().split('\n').map((x) => x.trim())); return { r: p.rows.map((x) => [x.io, x.amt, x.bal, x.bank].join('|')), miss: p.miss.length }; };
let p = P(`카카오뱅크 거래내역
  거래일시 구분 거래금액 거래 후 잔액 거래내용
  2026-12-01 09:00:00 입금 50000 50000 김민수
  거래일시 구분 거래금액 거래 후 잔액 거래내용
  우리은행
  2026-12-01 10:00:00 출금 50000 0 123456`); eq('카카오 쪽 머리글 아래 「우리은행」 + 잔액 0', p.r[1], '출금|50000|0|카카오뱅크');
p = P(`카카오뱅크 거래내역
  2026-12-01 09:00:00 입금 100000 300000 김민수 2026-12-02 10:00:00 출금
  50000 250000`); ok('마지막 거래의 잔액이 앞 거래와 이어지면 알림 없음', p.r.length === 2 && !p.miss, p);
const M = new Function(fs.readFileSync(path.join(SRC, 'src/MailParse.gs'), 'utf8').replace(/rpWkBack\(/g, '(') + '\nreturn MailParse_;')();
const cp = (loss) => M.coupang([{ name: '정산원천데이터', rows: [['ID', '배송건수', '총금액'], ['aa', 1, 1000]] }, { name: '분실및파손', rows: [['날짜', 'ID', '차감금액']].concat(loss) }]).noLoss;
eq('날짜 · 아이디가 다 빈 분실파손 줄도 알림', cp([['2026-12-01', 'aa', 100], ['2026-12-02', 'bb', 300], ['', '', 200]]), [200]);
eq('이름표 없는 합계 줄은 아님', cp([['2026-12-01', 'aa', 100], ['', '', 100]]), []);
// 비고 줄: 보기만인 반복 메모 「09:00 점검」 + 「14:00 고객 전화」
const s = require('./_srvmini.js').start(SRC, '2026-12-07T10:00:00+09:00'), T = JSON.stringify(s.tok);
const run = (day, to) => { const txt = s.J("(function () { const n = schNotes_()[0]; let l = []; readAll_(SH.MEMO).forEach(function (o) { if (schNoteOf_(schNotes_(), o.cat) === n.id) l = l.concat(schNoteDays_(o, '" + day + "', '" + day + "')); }); l.sort(function (p, q) { return memoSort_(memoView_(p), memoView_(q)); }); return { id: n.id, t: schNoteText_(l.map(memoView_)) }; })()");
  s.J('adm_schSave(' + T + ', ' + JSON.stringify([{ row: txt.id, date: day, value: to, old: txt.t }]) + ')');
  return s.J("(function () { const n = schNotes_()[0]; let l = []; readAll_(SH.MEMO).forEach(function (o) { if (schNoteOf_(schNotes_(), o.cat) === n.id) l = l.concat(schNoteDays_(o, '" + day + "', '" + day + "')); }); l.sort(function (p, q) { return memoSort_(memoView_(p), memoView_(q)); }); return schNoteText_(l.map(memoView_)); })()"); };
const label = s.J("schNotes_()[0].label");
['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'].forEach((d, i) => { const w = new Date(d + 'T00:00:00Z').getUTCDay();
  s.J('adm_memoSave(' + T + ', ' + JSON.stringify({ date: d, until: d, time: '09:00', content: '점검', rep: 'W' + w, cat: label }) + ')'); s.J('adm_memoSave(' + T + ', ' + JSON.stringify({ date: d, time: '14:00', content: '고객 전화', cat: label }) + ')'); });
let r = run('2026-12-08', '09:00 회의\n15:00 점검'); ok('두 줄을 새로 적으면 둘 다 저장', /09:00 회의/.test(r) && /15:00 점검/.test(r) && /09:00 점검/.test(r), r);
r = run('2026-12-09', '회의\n15:00 점검'); ok('시각 없는 줄과 함께', /회의/.test(r) && /15:00 점검/.test(r), r);
r = run('2026-12-10', '10:00 창고 방문\n16:00 점검'); ok('「창고 방문 / 16:00 점검」', /10:00 창고 방문/.test(r) && /16:00 점검/.test(r), r);
r = run('2026-12-11', '15:00 점검\n14:00 고객 전화'); ok('반복 줄의 시각만 고치면 메모가 더 생기지 않음', r === '09:00 점검\n14:00 고객 전화', r);
console.log(bad ? 'FAIL ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
