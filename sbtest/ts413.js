// (S413) 기사앱 정산서: 날짜 · 금액 · 건수 칸이 좁은 화면에서도 줄이 나뉘지 않게 (예: 「9/2 / 9」 · 「−7,6 / 10」 으로 깨지던 것)
//  사용: node sbtest/ts413.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
ok(/\.sl-tbl td\.n, \.sl-tbl th\.n, \.sl-tbl td\.d, \.sl-tbl th\.d \{ white-space: nowrap;/.test(ix), '1 표의 숫자 칸(.n) · 날짜 칸(.d) 은 줄바꿈 없음');
ok(/\.sl-tbl td:not\(\.n\):not\(\.d\) \{ word-break: keep-all; overflow-wrap: anywhere; \}/.test(ix), '2 글자 칸(상품명 · 노선)만 줄바꿈 · 띄어쓰기 없는 긴 글자도 칸 안에서 꺾임');
ok(/\.sl-line > b, \.sl-netrow b, \.sl-amt b \{ white-space: nowrap; flex: none; \}/.test(ix) && /\.sl-fold > summary span \{ white-space: nowrap; flex: none; \}/.test(ix), '3 지급 · 공제 줄의 금액 · 접는 제목의 「N건 · 금액」도 줄바꿈 없음');
const a0 = ix.indexOf('    const yongRows = '), a1 = ix.indexOf('\n', ix.indexOf('    const lossRows = '));
const slWon = (n) => Math.round(n).toLocaleString('en-US'), escH = (x) => String(x), slMd = (d) => { const p = String(d).split('-'); return (+p[1]) + '/' + (+p[2]); };
const sl = { yong: [{ date: '2026-10-29', camp: '강서1', route: '527B', mine: true, extra: 1234567, ours: true }], loss: [{ date: '2026-09-29', item: '셰프웨어 클리어플러스 콥셀러드 밀폐용기 원형 630ml 2개', type: '분실파손', waybill: '10331277136456', amt: 7610 }] };
const out = eval('(() => {' + ix.slice(a0, a1) + '; return yongRows + "\\n" + lossRows; })()');
ok(/<tr><td class="d">10\/29<\/td>/.test(out) && /<tr><td class="d">9\/29<\/td>/.test(out), '4 품앗이 · 분실파손 표의 날짜 칸에 줄바꿈 금지 표시');
ok(/<td class="n">−7,610<\/td>/.test(out) && /<td class="n">1,234,567<\/td>/.test(out), '5 금액 칸은 숫자 칸 그대로');
ok(/'<tr><td class="d">' \+ dayTxt\(x\)/.test(ix) && /<td class="d">' \+ slMd\(m\.from\)/.test(ix), '6 일자별 내역 · 다른 아이디 사용의 날짜 칸도 같음');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
