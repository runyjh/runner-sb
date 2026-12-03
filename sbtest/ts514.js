// (S514) 수행률 · 허위배송 파일의 「주차의 해」: 파일 이름의 해를 그대로 쓰지 않고, 파일 날짜에 아직 시작하지 않은 주차 · 그해에 없는 53주차는 지난해로
//  (2027-01-04 에 오는 WK53 파일 → 예전: 2027년 53주 = 2028년 1주 · 2027년 52 · 51 · 50주로 저장)
//  사용: node sbtest/ts514.js <runner-allinone 폴더>
const path = require('path'), fs = require('fs');
const A = fs.readFileSync(path.join(process.argv[2], 'src', 'Admin.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const grab = (name) => { const i = A.indexOf('function ' + name + '('); if (i < 0) return ''; let d = 0, j = A.indexOf('{', i); for (; j < A.length; j++) { if (A[j] === '{') d++; else if (A[j] === '}' && --d === 0) break; } return A.slice(i, j + 1); };
const mk = (today) => new Function('Date0', 'const Date = Date0;\n' + grab('rpWkBack') + '\n' + grab('rpWkYear') + '\n' + grab('parsePerfSheet') + '\nreturn { parse: parsePerfSheet, back: rpWkBack };')(today ? class extends Date { constructor(...a) { if (a.length) super(...a); else super(today); } } : Date);
const M = mk();
const file = (title, wks, name, m) => { const P = (m || M).parse([{ name: 's', rows: [[title], ['', '', ''].concat(wks.map((w, i) => i ? '' : '배송 수행률')), ['Wave', 'Camp', 'Route'].concat(wks.map((w) => 'WK' + w)), ['D1', '군포1', '212A'].concat(wks.map(() => 0.98))] }], name); return { P, got: P.rows.map((r) => { const t = (m || M).back(P.year, P.wk, r.ago); return t.year + '-W' + t.wk; }).sort().join(',') }; };
let x = file('수행률 안내 WK53', [50, 51, 52, 53], '수행률_20270104.xlsx');
ok(x.P.year === 2026 && x.got === '2026-W50,2026-W51,2026-W52,2026-W53', '1 1월 4일에 온 WK53 파일 → 2026년 50~53주 (' + x.P.year + ' · ' + x.got + ')');
x = file('수행률 안내 WK1', [51, 52, 53, 1], '수행률_20270111.xlsx');
ok(x.P.year === 2027 && x.got === '2026-W51,2026-W52,2026-W53,2027-W1', '2 1월 11일에 온 WK1 파일 → 2027년 1주 + 2026년 51~53주 (' + x.got + ')');
x = file('수행률 안내 WK1', [51, 52, 53, 1], '수행률_20270104.xlsx');
ok(x.P.year === 2027 && x.got === '2026-W51,2026-W52,2026-W53,2027-W1', '3 쿠팡이 그 주를 WK1 로 불러도 맞음 (' + x.got + ')');
x = file('수행률 안내 WK52', [49, 50, 51, 52], '수행률_20261228.xlsx');
ok(x.P.year === 2026 && x.got === '2026-W49,2026-W50,2026-W51,2026-W52', '4 12월 28일 WK52 파일은 그대로 2026년 (' + x.got + ')');
x = file('수행률 안내 WK52', [49, 50, 51, 52], '수행률_20270104.xlsx');
ok(x.P.year === 2026 && x.got === '2026-W49,2026-W50,2026-W51,2026-W52', '5 늦게 온 WK52 파일(1월 4일)도 2026년 (' + x.got + ')');
x = file('수행률 안내 WK44', [43, 44], '수행률_20261103.xlsx');
ok(x.P.year === 2026 && x.got === '2026-W43,2026-W44', '6 보통 파일은 그대로 (' + x.got + ')');
x = file('수행률 안내 WK48', [45, 46, 47, 48], '수행률_20261130.xlsx');
ok(x.got === '2026-W45,2026-W46,2026-W47,2026-W48', '7 11월 30일 WK48 파일 그대로 (' + x.got + ')');
x = file('수행률 안내', [52, 53, 1], '수행률_20270105.xlsx');
ok(x.P.wk === 1 && x.got === '2026-W52,2026-W53,2027-W1', '8 제목에 주차가 없는 해 넘김 파일(S133)도 그대로 (' + x.got + ')');
x = file('수행률 안내 WK53', [52, 53], '수행률.xlsx', mk(new Date(2027, 0, 5).getTime()));
ok(x.P.year === 2026 && x.got === '2026-W52,2026-W53', '9 이름에 날짜가 없으면 오늘 날짜로 (1월 5일 · WK53 → 2026년) (' + x.P.year + ' · ' + x.got + ')');
x = file('수행률 안내 WK2', [1, 2], '수행률_20280117.xlsx');
ok(x.P.year === 2028 && x.got === '2028-W1,2028-W2', '10 다음 해 보통 파일 (' + x.got + ')');
console.log(bad ? '문제 ' + bad + '가지' : '모두 통과');
process.exit(bad ? 1 : 0);
