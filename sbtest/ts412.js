// (S412) 기사앱 정산서 노선별 내역: 단가 칸 머리글을 고정 · 백업 · 일시로 구별하지 않고 모두 「단가」
//  사용: node sbtest/ts412.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const ix = fs.readFileSync(path.join(process.argv[2], 'src', 'Index.html'), 'utf8');
let bad = 0; const ok = (c, m) => { if (c) console.log('통과 ' + m); else { bad++; console.log('문제 ' + m); } };
const a0 = ix.indexOf('    const hows = [...new Set((sl.routes'), a1 = ix.indexOf('\n', ix.indexOf("    const routes = (sl.routes || []).map((x) => '<tr><td>' + escH(x.camp)"));
const run = (routes) => { const slWon = (n) => Math.round(n).toLocaleString('en-US'), escH = (x) => String(x), sl = { routes }; return eval('(() => {' + ix.slice(a0, a1) + '; return howHead + "|" + routes; })()'); };
const R = (how) => ({ camp: '강서1', route: '527B', how, unit: 840, inc: 0, qty: 10, amt: 8400 });
['고정', '백업', '일시', '품앗이', '원청', ''].forEach((h) => ok(/^단가\|/.test(run([R(h)])), '머리글 = 「단가」 (' + (h || '표시 없음') + ' 기사)'));
const mix = run([R('고정'), R('백업'), R('일시'), R('품앗이')]);
ok(/^단가\|/.test(mix) && !/>고정<|>백업<|>일시</.test(mix), '여러 단가가 섞여도 줄마다 고정 · 백업 · 일시 표시 없음');
ok(/>품앗이</.test(mix), '품앗이 줄 표시는 그대로');
ok(!/'일시단가'|'기본단가'/.test(ix.slice(a0, a1)), '기사앱 노선별 내역에 고정단가 · 백업단가 · 일시단가 · 기본단가 글자가 없음');
console.log(bad ? '문제 ' + bad + '건' : '모두 통과'); process.exit(bad ? 1 : 0);
