// (S438) 기사앱 정산서 노선별 · 일자별 내역: 단가 · 가중치 · 최종단가 칸 · 칸 너비 고정 · 숫자 오른쪽 · 글자 왼쪽 정렬
//  사용: node sbtest/ts438.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const a0 = ix.indexOf('    const hows = [...new Set((sl.routes'), a1 = ix.indexOf('\n', ix.indexOf("    const routes = (sl.routes || []).map((x) => '<tr><td class=\"l\">"));
const run = (rs) => { const slWon = (n) => Math.round(n).toLocaleString('en-US'), escH = (x) => String(x), sl = { routes: rs }; return eval('(() => {' + ix.slice(a0, a1) + '; return { hasInc, routes }; })()'); };
const r = run([{ camp: '인천8', route: '119A', how: '고정', unit: 950, inc: 25, qty: 2800, amt: 2730000 }, { camp: '인천8', route: '123A', how: '고정', unit: 1010, inc: 0, qty: 10, amt: 10100 }]);
ok(r.hasInc && /<td class="l"><b class="rt">119A<\/b><small class="cp">인천8<\/small><\/td><td class="n">2,800<\/td><td class="n">950<\/td><td class="n">\+25<\/td><td class="n fin">975<\/td><td class="n">2,730,000<\/td>/.test(r.routes), '1 노선(위 노선 · 아래 캠프) · 건수 · 단가 950 · 가중치 +25 · 최종단가 975 · 금액');
ok(/<td class="n">1,010<\/td><td class="n">-<\/td><td class="n fin">1,010<\/td>/.test(r.routes), '2 가중치 없는 노선은 최종단가 = 단가');
const n = run([{ camp: 'A', route: '1A', unit: 900, inc: 0, qty: 1, amt: 900 }]);
ok(!n.hasInc && !/fin/.test(n.routes), '3 가중치가 하나도 없으면 가중치 · 최종단가 칸 없음');
ok(/<th class="n">가중치<\/th><th class="n">최종단가<\/th>/.test(ix) && /최종단가 = 단가 \+ 가중치/.test(ix) && /<td><\/td><td><\/td>' : ''\) \+ '<td class="n">' \+ slWon\(ra\)/.test(ix), '4 머리글 · 안내 문구 · 합계 줄 칸 수 맞춤');
ok(/class="sl-tbl sl-days sl-al"><colgroup>/.test(ix) && /<td class="l">' \+ txt \+ '<\/td>/.test(ix), '5 일자별 내역도 칸 너비 고정 · 노선 왼쪽 정렬');
ok(/\.sl-al th\.n, \.sl-al td\.n \{ text-align: right;/.test(ix) && /\.sl-al \{ table-layout: fixed;/.test(ix), '6 숫자 오른쪽 · 칸 너비 고정');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
