// (S895) 기사앱 배송가이드 지도 화면에서 휴대폰 [뒤로] = 화면의 ← (예전: [뒤로] 목록에 이 화면이 없어 눌러도 아무 일도 안 일어남)
//  사용: node sbtest/ts895.js <runner-allinone 폴더>
const fs = require('fs'), path = require('path');
const idx = fs.readFileSync(path.join(process.argv[2] || 'runyjh/runner-allinone', 'src', 'Index.html'), 'utf8');
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } };
const m = /const BACK_BTN = (\{[\s\S]*?\n  \});/.exec(idx);
ok(!!m, '[뒤로] 단추 목록을 찾음');
let B = {}; try { B = new Function('return ' + m[1].replace(/\/\*[\s\S]*?\*\//g, '') + ';')(); } catch (e) { ok(false, '목록을 읽지 못함 ' + e); }
ok(/<section id="v-guide"/.test(idx) && /id="dgBack"/.test(idx), '배송가이드 화면과 ← 단추가 있음');
ok(B.guide === '#dgBack', '배송가이드 화면의 [뒤로] = #dgBack (' + B.guide + ')');
ok(B.sched === '#scBack' && B.pumasi === '#pmBack' && B.eod === '#eoBack', '다른 화면은 그대로');
Object.keys(B).forEach((v) => ok(new RegExp('id="v-' + v + '"').test(idx), 'v-' + v + ' 화면이 있음'));
console.log(fails ? '실패 ' + fails + ' / ' + n : 'OK ' + n + ' 모두 통과'); process.exit(fails ? 1 : 0);
