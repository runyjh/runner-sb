// 통장 PDF 글자 줄 무작위: 카카오 · 우리 내역을 만들어 줄을 아무 데서나 가르고 · 붙이고 · 쪽 머리글을 끼운 뒤 읽음 → 틀리게 읽었는데 알림(못 읽은 줄 · 잔액 안 이어짐)도 없으면 보고
//  사용: node sbtest/sim-pdf.js [원본 폴더] [씨앗] [번]
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone'), 'src/Admin.html'), 'utf8');
const cut = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + a); return h.slice(i, j); };
const parse = new Function(cut('const KIND_RX =', '\n') + '\n' + cut("const num = (v) => { const t = String(v == null ? '' : v).replace(/[,\\s원₩]/g", '\n') + '\n' + cut('function parseLines(lines) {', '/** 엑셀·CSV') + '\nreturn parseLines;')();
let sd = +process.argv[3] || 1; const R = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, I = (n) => Math.floor(R() * n), pk = (a) => a[I(a.length)];
const wn = (n) => n.toLocaleString('en-US'), p2 = (n) => String(n).padStart(2, '0');
const MEMO = ['홍길동', '가나다물류', '정산 12345', '1234', '카카오뱅크', '우리은행', '급여 12월', '', '', '우리은행 홍길동', 'KB 1,000', '유류 - 3', '3', '2026.02.28 09:00:00 정산', '(주)러너 물류', '식비', '보험료 12-3', '이자'];
const N = +process.argv[4] || 20000; let bad = 0, falseA = 0, wrong = 0, tx = 0;
for (let c = 0; c < N; c++) {
  const L = [], T = [], accts = R() < .2 ? 2 : 1; let brk = 0;
  for (let a = 0; a < accts; a++) {
    const K = R() < .5, n = 1 + I(6), desc = R() < .3, sep = pk(['.', '-']); let bal = I(3) ? I(3000) * 1000 : I(5000), day = 1 + I(5); const rs = [];
    for (let i = 0; i < n; i++) { const io = R() < .5 ? '입금' : '출금', amt = R() < .8 ? (1 + I(900)) * 100 : 1 + I(9999); bal += io === '입금' ? amt : -amt; day += I(3); rs.push({ date: '2026-12-' + p2(Math.min(day, 28)), time: p2(9 + i) + ':' + p2(I(60)) + ':00', io, amt, bal, memo: pk(MEMO), K }); }
    if (desc) rs.reverse();
    const head = K ? pk([['카카오뱅크 거래내역서', '거래일시 구분 거래금액 거래후잔액 거래내용(메모)'], ['카카오뱅크 거래내역'], ['거래일시 구분 거래금액 거래후잔액 거래내용']]) : pk([['우리은행 거래실적증명서', '거래일시 구분 내용 지급금액 입금금액 잔액'], ['우리은행 거래실적증명서'], ['우리은행 입출금 내역', '지급금액 입금금액 잔액']]);
    if (a || R() < .93) L.push(...head); L.push('계좌번호 ' + (K ? '3333-00-000000' : '1002-000-00000') + a);
    rs.forEach((x, i) => {
      const d = x.date.replace(/-/g, sep) + ' ' + x.time, out = x.io === '출금';
      const s = K ? [d, x.io, (out ? '-' : '') + wn(x.amt), wn(x.bal), x.memo, R() < .6 ? '일반이체' : ''].filter(Boolean).join(' ') : [d, pk(['인터넷', '펌뱅킹', '타행이체', '이체', '입금', '출금']), x.memo, out ? wn(x.amt) : pk(['0', '-']), out ? pk(['0', '-']) : wn(x.amt), wn(x.bal)].filter(Boolean).join(' ');
      let ls = [s]; if (R() < .2) { brk = 1; const w = s.split(' '), at = [...new Set([2 + I(w.length - 2), 2 + I(w.length - 2)].slice(0, 1 + I(2)))].sort((p, q) => p - q); ls = []; let o = 0; at.forEach((k) => { if (k > o) ls.push(w.slice(o, k).join(' ')); o = k; }); ls.push(w.slice(o).join(' ')); ls = ls.filter(Boolean); }
      if (ls.length === 1 && !brk && R() < .05 && L.length && T.length) L[L.length - 1] += ' ' + ls[0]; else L.push(...ls);
      T.push(x);
      if (R() < .08) { L.push(pk(['Page 2/5', '2/5'])); if (R() < .5) L.push(...head.slice(-1)); }
    });
  }
  let lines = L, truth = T;
  let P; try { P = parse(lines.slice()); } catch (e) { console.log('■ 멈춤', e.message, lines); bad++; continue; }
  const k = (x) => [x.date, x.io, x.amt, x.bal].join('|'), okk = P.rows.map(k).join('\n') === truth.map(k).join('\n'), al = P.miss.length || (P.gap || []).length; tx += truth.length;
  if (!okk) { wrong++; if (!al) { bad++; if (bad <= 6) console.log('■ 알림 없이 틀림\n' + lines.join('\n') + '\n → ' + P.rows.map((x) => k(x) + ' ' + x.memo + ' ' + x.bank).join('\n → ')); } } else if (al) falseA++;
}
console.log('내역', N, '거래', tx, '· 틀리게 읽음(알림 있음)', wrong - bad, '· 알림 없이 틀림', bad, '· 맞는데 알림', falseA);
