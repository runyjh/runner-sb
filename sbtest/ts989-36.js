// (S989-36) 8차 검토: 은행 엑셀 이름 칸 차례 · 열 구성이 다른 두 시트 · 잔액이 다른 거래 · 삭제된 기사의 공지 숨기기 · 계산서 「월-일」을 10/31 로 적은 때 · 직원 급여 창 두 장
//  사용: node sbtest/ts989-36.js [원본 폴더]
const fs = require('fs'), path = require('path'), SRC = process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone');
const h = fs.readFileSync(path.join(SRC, 'src/Admin.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const BK = new Function(cut('const xlDate =', '\n  };') + '\n  };\n' + cut('const KIND_RX =', '\n') + '\n' + cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n') + '\n' + cut('function parseLines(lines) {', 'async function onFile') + '\nreturn { parseLines, parseSheets };')();
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; }, eq = (n, a, b) => ok(n, JSON.stringify(a) === JSON.stringify(b), a);
const sh = (...S) => BK.parseSheets(S.map((t, i) => ({ name: '시트' + (i + 1), rows: t.trim().split('\n').map((l) => l.trim().split('|').map((x) => x.trim())) }))).rows.map((x) => [x.acct, x.io, x.amt, x.memo].join('|'));
const nm = (t) => sh(t).map((x) => x.split('|')[3]);
eq('「거래처」가 「기타내용」보다 먼저', nm(`거래일시|입금액|잔액|기타내용|거래처
  2026-12-01 09:00:00|1000|1000|잡비|김민수`), ['김민수']);
eq('「적요」가 「메모」보다 먼저', nm(`거래일시|입금액|잔액|메모|적요
  2026-12-01 09:00:00|1000|1000|내가 적은 글|김민수`), ['김민수']);
eq('「내용」이 「거래처」 · 「적요」보다 먼저', nm(`거래일시|적요|입금액|잔액|내용|거래처
  2026-12-01 09:00:00|모바일|1000|1000|김민수|우리`), ['김민수']);
const X = `계좌번호|1002-1
  거래일시|입금액|잔액|기재내용
  2026-12-01 09:00:00|1000|5000|김민수`, Y = `계좌번호|1002-1
  거래일시|입금액|잔액|적요|보낸분
  2026-12-01 09:00:00|1000|5000|이체|김민수`;
eq('열 구성이 다른 두 시트의 같은 거래는 한 번', sh(X, Y).length, 1);
const D = (b) => `계좌번호|1002-1
  거래일자|입금액|잔액|기재내용
  2026-12-01|1000|` + b + `|김민수`;
eq('날짜만 있고 잔액이 다르면 다른 거래', sh(D(5000), D(6000)).length, 2);
eq('날짜 · 잔액이 같으면 한 번', sh(D(5000), D(5000)).length, 1);
eq('둘째 시트에만 두 번 있으면 두 건', sh(`계좌번호|1002-1
  거래일자|입금액|기재내용
  2026-12-01|1000|김민수`, `계좌번호|1002-1
  거래일자|입금액|기재내용
  2026-12-01|1000|김민수
  2026-12-01|1000|김민수`).length, 2);
// (S989-37) 9차 검토
eq('「상대은행」은 이름이 아님', nm(`거래일시|입금액|잔액|상대은행|통장표시내용
  2026-12-01 09:00:00|1000|1000|국민은행|김민수`), ['김민수']);
const Z = (m, b) => `계좌번호|1002-1
  거래일자|입금액|` + (b == null ? '' : '잔액|') + `적요|메모
  2026-12-01|1000|` + (b == null ? '' : b + '|') + `김민수|` + m;
eq('잔액이 없고 메모만 다르면 다른 거래', sh(Z('1차'), Z('2차')).length, 2);
eq('잔액이 없고 다 같으면 한 번', sh(Z('1차'), Z('1차')).length, 1);
eq('잔액 0원도 잔액', sh(Z('', 0), Z('', 1000)).length, 2);
eq('열 구성 · 이름 칸이 달라도 잔액까지 같으면 한 번', sh(X, `계좌번호|1002-1
  거래일시|입금액|잔액|내용
  2026-12-01 09:00:00|1000|5000|모바일이체`).length, 1);
for (const f of ['Admin', 'Index']) { const m = /md = it && it\.md \? (.+) : \[\];/.exec(fs.readFileSync(path.join(SRC, 'src/' + f + '.html'), 'utf8')), g = new Function('it', 'return ' + m[1]); eq(f + ' 월-일 읽기', ['10-31', '10/31', '10.31', '2026-10-31', '10-31-2026', '가'].map((x) => g({ md: x }).join('-')), ['10-31', '10-31', '10-31', '10-31', '10-31', '']); }
ok('직원 급여 창은 하나만', /currentView !== 'payroll' \|\| \$\('#prStaffOv'\)/.test(h) && /currentView !== 'payroll' \|\| \$\('#prPickOv'\)/.test(h));
const s = require('./_srvmini.js').start(SRC, '2026-12-07T10:00:00+09:00'), T = JSON.stringify(s.tok);
const c = s.J('adm_noticeSave(' + T + ", { title: '공지', body: 'x', targetDrv: ['D111'], status: '게시' })");
ok('삭제된 기사에게만 게시는 안 됨', !c.ok, c);
s.ev("appendObj_(SH.NOTICE, { id: 'N1', title: '옛 공지', body: 'x', targetDrv: 'D111', status: NST.ON, createdAt: nowText_() }); 1");
const c2 = s.J('adm_noticeSave(' + T + ", { id: 'N1', title: '옛 공지', body: 'x', targetDrv: ['D111'], status: '숨김' })"), n1 = s.J("readAll_(SH.NOTICE).filter(function (o) { return o.id === 'N1'; })[0]");
ok('숨김으로는 바뀌고 받을 사람은 그대로', c2.ok && n1.status === '숨김' && n1.targetDrv === 'D111', [c2, n1]);
console.log(bad ? 'FAIL ' + bad : '모두 통과'); process.exit(bad ? 1 : 0);
