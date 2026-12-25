// 은행 엑셀 무작위: 카카오 · 우리 모양의 표를 열 이름 · 순서 · 안내 줄 · 빈 칸을 바꿔 가며 만들어 읽음 → 금액 · 입출금 · 잔액 · 이름 · 계좌가 맞는지
//  사용: node sbtest/sim-xls.js <runner-allinone 폴더> <씨앗> <번 수>
const fs = require('fs'), h = fs.readFileSync(process.argv[2] + '/src/Admin.html', 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const parse = new Function(cut('const xlDate =', '\n  };') + '\n  };\n' + cut('const KIND_RX =', '\n') + '\n' + cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n') + '\n' + cut('function parseLines(lines) {', 'async function onFile') + '\nreturn parseSheets;')();
let sd = +process.argv[3] || 1; const R = () => { sd = (sd * 48271) % 2147483647; return sd / 2147483647; }, pk = (a) => a[R() * a.length | 0], N = +process.argv[4] || 5000;
const NAMES = ['홍길동', '김민수', '이영희', '(주)러너', '카카오페이', '우리은행', '쿠팡', '거래일자변경', '출금취소', 'ATM 1234'], KINDS = ['인터넷', '모바일', '타행이체', '자동이체', '체크카드', 'CMS'];
let bad = 0, cells = 0; const cnt = {};
for (let n = 0; n < N; n++) {
  const sheets = [], want = [], nS = R() < .3 ? 2 : 1;
  for (let s = 0; s < nS; s++) {
    const bank = pk(['카카오뱅크', '우리은행']), acct = bank === '카카오뱅크' ? '3333-0' + (s + 1) + '-' + (1000000 + (R() * 9e6 | 0)) : '1002-' + (s + 1) + '00-' + (100000 + (R() * 9e5 | 0));
    const style = pk(['two', 'two', 'signed', 'io', 'amtOut']), commas = R() < .6, f = (v) => { const t = commas ? v.toLocaleString('ko-KR') : v; return R() < .1 ? String(t) + '원' : t; };
    const cDate = pk(['거래일시', '거래일자', '거래일', '거래 일시']), cIn = pk(['입금액', '맡기신금액', '입금(원)', '입금', '입금금액']), cOut = { '입금액': '출금액', '맡기신금액': '찾으신금액', '입금(원)': '출금(원)', '입금': '출금', '입금금액': '지급금액' }[cIn], cBal = pk(['잔액', '거래후잔액', '거래후 잔액', '잔액(원)']);
    const nameCols = pk([['내용'], ['기재내용'], ['적요', '기재내용'], ['거래내용'], ['적요', '내용'], ['거래구분', '거래내용'], ['적요', '보낸분/받는분'], ['기재내용', '보낸분/받는분'], ['적요', '내용', '메모']]);
    let cols = [cDate].concat(style === 'two' ? (R() < .5 ? [cOut, cIn] : [cIn, cOut]) : style === 'signed' ? [pk(['거래금액', '금액'])] : style === 'io' ? ['구분', '거래금액'] : ['거래금액', cOut], [cBal], nameCols);
    if (R() < .3) cols.push(pk(['취급점', '거래점', '비고란'])); if (R() < .2) cols.unshift('No');
    const rows = []; if (R() < .8) rows.push([pk([bank + ' 거래내역', bank === '우리은행' ? '우리은행 계좌거래내역 조회' : '카카오뱅크 거래내역'])]); else rows.push([bank]);
    if (R() < .3) rows.splice(R() * 2 | 0, 0, pk([['조회기준', '거래일자순'], ['조회기간', '2026-12-01 ~ 2026-12-31'], ['거래일시', '전체'], ['구분', '입금+출금']]));
    rows.push(R() < .5 ? ['계좌번호', acct] : ['계좌번호 : ' + acct]); if (R() < .3) rows.push(pk([['예금주', '러너'], ['총 입금액', 1000], ['조회일시', '2026-12-25 10:00'], []]));
    rows.push(cols); let bal = 1e6 + (R() * 1e6 | 0), t = Date.parse('2026-12-01T00:00:00Z');
    for (let k = 0, K = 2 + (R() * 5 | 0); k < K; k++) {
      t += R() * 3e7; const inn = R() < .5, amt = 100 * (1 + (R() * 9000 | 0)); bal += inn ? amt : -amt; const d = new Date(t).toISOString(), date = d.slice(0, 10), time = d.slice(11, 19), name = pk(NAMES), kind = pk(KINDS), o = {};
      const zero = pk(['', 0, '-', null]);
      o[cDate] = pk([date + ' ' + time, date.replace(/-/g, '.') + ' ' + time]); o.No = k + 1;
      if (style === 'two') { o[cIn] = inn ? f(amt) : zero; o[cOut] = inn ? zero : f(amt); } else { const a = inn ? amt : -amt, c = cols.find((x) => /금액/.test(x) && x !== cOut); o[c] = f(style === 'io' && commas ? amt : a); if (style === 'io') o['구분'] = inn ? '입금' : '출금'; if (style === 'amtOut') o[cOut] = inn ? zero : f(amt); }
      o[cBal] = f(bal); const last = nameCols[nameCols.length - 1], main = nameCols.find((x) => /기재내용|거래내용|^내용$/.test(x)) || last;
      nameCols.forEach((x) => { o[x] = /적요|거래구분/.test(x) ? kind : x === main ? name : x === '메모' ? '' : ''; }); if (nameCols.includes('기재내용') && nameCols.includes('보낸분/받는분') && R() < .5) { o['기재내용'] = ''; o['보낸분/받는분'] = name; }
      o['취급점'] = o['거래점'] = '강남'; o['비고란'] = '';
      rows.push(cols.map((c) => (o[c] === undefined ? '' : o[c]))); want.push([bank, acct, date, time, inn ? '입금' : '출금', amt, bal, name].join('|'));
    }
    sheets.push({ name: 'Sheet' + (s + 1), rows });
  }
  const P = parse(JSON.parse(JSON.stringify(sheets))), got = P.rows.map((x) => [x.bank, x.acct, x.date, x.time, x.io, x.amt, x.bal, x.memo].join('|')); cells += want.length;
  if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; const i = want.findIndex((x, j) => x !== got[j]), a = (want[i] || '').split('|'), b = (got[i] || '').split('|'), w = !got.length ? '하나도 못 읽음' : got.length !== want.length ? '줄 수' : ['은행', '계좌', '날짜', '시각', '입출금', '금액', '잔액', '이름'].filter((x, j) => a[j] !== b[j]).join('·'); cnt[w] = (cnt[w] || 0) + 1; if (cnt[w] <= 2) console.log('■', w, '\n  바름', want[i], '\n  읽음', got[i], '\n  ', JSON.stringify(sheets.map((s) => s.rows.slice(0, 7))).slice(0, 700)); }
}
console.log('파일', N, '거래', cells, 'bad', bad, JSON.stringify(cnt));
