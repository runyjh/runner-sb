// (S989-29) 쿠팡 정산서 올리기: 아이디가 빈 줄에 금액이 있으면 알려 줌 (합계 줄은 아님)
//  사용: node sbtest/ts989-29.js [원본 폴더]
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(path.join(process.argv[2] || path.join(__dirname, '../runyjh/runner-allinone'), 'src/Admin.html'), 'utf8');
const i = h.indexOf('  const ST_RAW_MAP ='), P = new Function(h.slice(i, h.indexOf('  function b64(buf)', i)) + '\nreturn parseCoupang;')();
let bad = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(d))); if (!c) bad++; };
const H = ['구분', 'ID', '라우트', '배송일자', '배송건수', '총금액'], S = (rows) => [{ name: '정산원천데이터', rows: [H].concat(rows) }];
let r = P(S([['배송', 'a@x', '101A', '2026-12-01', 10, 9000], ['배송', 'b@x', '102A', '2026-12-01', 20, 18000], ['조정', '', '', '2026-12-01', 0, -5000], ['합계', '', '', '', 30, 22000], ['', '', '', '', 30, 27000]]));
ok('아이디 빈 조정 줄만 알림', r.raw.length === 2 && r.total === 27000 && r.noId.length === 1 && r.noId[0] === -5000, r);
r = P(S([['배송', 'a@x', '101A', '2026-12-01', 10, 9000], [], ['', '', '', '', '', 0]])); ok('빈 줄은 알리지 않음', r.noId.length === 0 && r.raw.length === 1, r);
console.log(bad ? '\n실패 ' + bad : '\n모두 통과'); process.exit(bad ? 1 : 0);
